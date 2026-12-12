import { apply, createWorld, daysLeft, decide, setBalance, World } from './helpers';

let world: World;
beforeAll(async () => {
  world = await createWorld();
});
afterAll(() => world.app.close());

describe('balances', () => {
  it('QA-06 shows my own balances', async () => {
    const response = await world.as.employee.get('/balances').expect(200);
    expect(response.body.total).toBe(1);
    expect(response.body.items[0].balances.map((b: { days_left: number }) => b.days_left)).toEqual([15, 10, 14]);
    // Reading saves nothing.
    expect(await world.prisma.leaveBalance.count()).toBe(0);
  });

  it('QA-07 reduces the balance when a request is approved', async () => {
    const id = await apply(world, 'employee', '2026-07-05', '2026-07-07');
    expect(await daysLeft(world, 'employee')).toBe(10);
    await decide(world, 'manager', id, 'approve').expect(200);
    expect(await daysLeft(world, 'employee')).toBe(7);
  });

  it('QA-08 keeps the balance when a request is rejected or cancelled', async () => {
    await setBalance(world, 'employee', 7);
    const rejected = await apply(world, 'employee', '2026-08-02', '2026-08-03');
    await decide(world, 'manager', rejected, 'reject').expect(200);
    const cancelled = await apply(world, 'employee', '2026-08-09', '2026-08-10');
    await world.as.employee.post(`/leave-requests/${cancelled}/cancel`).expect(200);
    expect(await daysLeft(world, 'employee')).toBe(7);
  });

  it('shows another year with the full allowance', async () => {
    const response = await world.as.employee.get('/balances?year=2027').expect(200);
    expect(response.body.items[0].year).toBe(2027);
    expect(response.body.items[0].balances.map((b: { days_left: number }) => b.days_left)).toEqual([15, 10, 14]);
  });
});
