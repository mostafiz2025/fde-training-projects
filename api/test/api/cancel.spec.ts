import { apply, clearRequests, createWorld, decide, Who, World } from './helpers';

let world: World;
beforeAll(async () => {
  world = await createWorld();
});
beforeEach(() => clearRequests(world));
afterAll(() => world.app.close());

const cancel = (who: Who, id: string) => world.as[who].post(`/leave-requests/${id}/cancel`);

describe('cancelling', () => {
  it('QA-21 lets an employee cancel a pending request', async () => {
    const id = await apply(world, 'employee', '2026-07-05', '2026-07-05');
    const response = await cancel('employee', id).expect(200);
    expect(response.body.status).toBe('CANCELLED');
  });

  it.each(['approve', 'reject'] as const)('QA-22 refuses to cancel a decided request (%s)', async (action) => {
    const id = await apply(world, 'employee', '2026-07-05', '2026-07-05');
    await decide(world, 'manager', id, action).expect(200);
    await cancel('employee', id).expect(409);
  });

  it.each(['manager', 'hr'] as const)('QA-23 forbids managers and the HR officer from cancelling (%s)', async (who) => {
    const id = await apply(world, who, '2026-07-05', '2026-07-05');
    await cancel(who, id).expect(403);
  });

  it('hides another person’s request from an employee', async () => {
    const id = await apply(world, 'bangla', '2026-07-05', '2026-07-05');
    await cancel('employee', id).expect(404);
  });
});
