import { addPastRequest, apply, clearRequests, createWorld, daysLeft, decide, setBalance, World } from './helpers';

let world: World;
beforeAll(async () => {
  world = await createWorld();
});
beforeEach(() => clearRequests(world));
afterAll(() => world.app.close());

const employeeRequest = () => apply(world, 'employee', '2026-07-05', '2026-07-07');
const statusOf = async (id: string) => (await world.prisma.leaveRequest.findUniqueOrThrow({ where: { id } })).status;

describe('deciding', () => {
  it('QA-24 approves a team request with a comment', async () => {
    const response = await decide(world, 'manager', await employeeRequest(), 'approve', 'ছুটি অনুমোদিত').expect(200);
    expect(response.body.status).toBe('APPROVED');
    expect(response.body.decision).toMatchObject({ comment: 'ছুটি অনুমোদিত', decided_by: 'Karim Uddin' });
  });

  it.each(['approve', 'reject'] as const)('QA-25 requires a comment to approve or reject (%s)', async (action) => {
    const id = await employeeRequest();
    const response = await decide(world, 'manager', id, action, '  ').expect(422);
    expect(response.body.errors).toEqual([{ field: 'comment', message: 'Enter a comment.' }]);
    expect(await statusOf(id)).toBe('PENDING');
  });

  it.each(['manager', 'hr'] as const)('QA-26 forbids deciding your own request (%s)', async (who) => {
    const id = await apply(world, who, '2026-07-05', '2026-07-05');
    await decide(world, who, id, 'approve').expect(403);
  });

  it('QA-27 refuses to decide a request that is no longer pending', async () => {
    const id = await employeeRequest();
    await decide(world, 'manager', id, 'reject').expect(200);
    await decide(world, 'manager', id, 'approve').expect(409);
    const cancelled = await employeeRequest();
    await world.as.employee.post(`/leave-requests/${cancelled}/cancel`).expect(200);
    await decide(world, 'manager', cancelled, 'approve').expect(409);
  });

  it('QA-29 lets the HR officer decide a line manager’s request', async () => {
    const id = await apply(world, 'otherManager', '2026-07-05', '2026-07-05');
    await decide(world, 'hr', id, 'approve').expect(200);
  });

  it('QA-30 forbids the HR officer from deciding an employee’s request', async () => {
    await decide(world, 'hr', await employeeRequest(), 'approve').expect(403);
  });

  it('QA-31 lets the designated manager decide the HR officer’s request', async () => {
    const id = await apply(world, 'hr', '2026-07-05', '2026-07-05');
    await decide(world, 'otherManager', id, 'approve').expect(404);
    await decide(world, 'manager', id, 'approve').expect(200);
  });

  it('QA-32 refuses an approval that would take the balance below zero', async () => {
    const id = await employeeRequest();
    await setBalance(world, 'employee', 2);
    await decide(world, 'manager', id, 'approve').expect(409);
    expect(await statusOf(id)).toBe('PENDING');
    expect(await daysLeft(world, 'employee')).toBe(2);
    expect(await world.prisma.decision.count()).toBe(0);
  });

  it('QA-33 approves a pending request after its start date has passed', async () => {
    const { id } = await addPastRequest(world, 'employee', '2026-05-03', '2026-05-04', 2);
    await decide(world, 'manager', id, 'approve').expect(200);
    expect(await daysLeft(world, 'employee')).toBe(8);
  });

  it('QA-34 refuses a late approval without enough balance', async () => {
    const { id } = await addPastRequest(world, 'employee', '2026-05-03', '2026-05-04', 2);
    await setBalance(world, 'employee', 1);
    await decide(world, 'manager', id, 'approve').expect(409);
    expect(await statusOf(id)).toBe('PENDING');
  });

  it('QA-35 rejects a pending request after its start date has passed', async () => {
    const { id } = await addPastRequest(world, 'employee', '2026-05-03', '2026-05-04', 2);
    await setBalance(world, 'employee', 1);
    await decide(world, 'manager', id, 'reject').expect(200);
    expect(await daysLeft(world, 'employee')).toBe(1);
  });
});

describe('actions at the same moment', () => {
  it('saves one of two approvals', async () => {
    const id = await employeeRequest();
    const results = await Promise.all([decide(world, 'manager', id, 'approve'), decide(world, 'manager', id, 'approve')]);
    expect(results.map((r) => r.status).sort()).toEqual([200, 409]);
    expect(await daysLeft(world, 'employee')).toBe(7);
  });

  it('never overdraws the balance with two different requests', async () => {
    const first = await employeeRequest();
    const second = await apply(world, 'employee', '2026-07-12', '2026-07-14');
    await setBalance(world, 'employee', 4);
    const results = await Promise.all([decide(world, 'manager', first, 'approve'), decide(world, 'manager', second, 'approve')]);
    expect(results.map((r) => r.status).sort()).toEqual([200, 409]);
    expect(await daysLeft(world, 'employee')).toBe(1);
  });

  it('either approves or cancels, never both', async () => {
    const id = await employeeRequest();
    const results = await Promise.all([
      decide(world, 'manager', id, 'approve'),
      world.as.employee.post(`/leave-requests/${id}/cancel`),
    ]);
    expect(results.map((r) => r.status).sort()).toEqual([200, 409]);
    const approved = (await statusOf(id)) === 'APPROVED';
    expect(await daysLeft(world, 'employee')).toBe(approved ? 7 : 10);
  });
});
