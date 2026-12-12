import { body, createWorld, World } from './helpers';

let world: World;
beforeAll(async () => {
  world = await createWorld();
});
afterAll(() => world.app.close());

const preview = (start: string, end: string) =>
  world.as.employee.post('/leave-requests/preview').send(body(world, start, end));

describe('preview', () => {
  it('QA-10 shows working days and balance left before sending', async () => {
    const response = await preview('2026-06-18', '2026-06-22').expect(200);
    expect(response.body).toEqual({ working_days: 3, balance_left: 7 });
    expect(await world.prisma.leaveRequest.count()).toBe(0);
    expect(await world.prisma.leaveBalance.count()).toBe(0);
  });

  it('names every bad field', async () => {
    const response = await world.as.employee.post('/leave-requests/preview').send({}).expect(422);
    expect(response.body.errors.map((e: { field: string }) => e.field)).toEqual(['leave_type', 'start_date', 'end_date']);
    await preview('2026-06-22', '2026-06-18').expect(422);
  });
});
