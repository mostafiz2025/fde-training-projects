import { apply, body, clearRequests, createWorld, decide, setBalance, World } from './helpers';

let world: World;
beforeAll(async () => {
  world = await createWorld();
});
beforeEach(() => clearRequests(world));
afterAll(() => world.app.close());

const send = (start: string, end: string) => world.as.employee.post('/leave-requests').send(body(world, start, end));
const fields = (response: { body: { errors: { field: string }[] } }) => response.body.errors.map((e) => e.field);

describe('sending a request', () => {
  it('QA-11 rejects leave longer than the balance', async () => {
    await setBalance(world, 'employee', 3);
    const response = await send('2026-07-05', '2026-07-08').expect(422);
    expect(response.body.errors[0].message).toBe('This needs more days than you have left.');
  });

  it('QA-12 accepts leave equal to the balance', async () => {
    await setBalance(world, 'employee', 3);
    const response = await send('2026-07-05', '2026-07-07').expect(201);
    expect(response.body).toMatchObject({ status: 'PENDING', working_days: 3, can_cancel: true });
  });

  it('QA-13 ignores pending requests when checking the balance', async () => {
    await setBalance(world, 'employee', 5);
    await apply(world, 'employee', '2026-07-05', '2026-07-08');
    await send('2026-07-12', '2026-07-14').expect(201);
  });

  it('QA-14 rejects a request starting on the last day of an approved one', async () => {
    const id = await apply(world, 'employee', '2026-07-05', '2026-07-07');
    await decide(world, 'manager', id, 'approve').expect(200);
    const response = await send('2026-07-07', '2026-07-08').expect(409);
    expect(response.body.errors[0]).toEqual({ field: 'start_date', message: 'You already have a request on these dates.' });
  });

  it('QA-15 rejects a request overlapping a pending one', async () => {
    await apply(world, 'employee', '2026-07-05', '2026-07-07');
    await send('2026-07-06', '2026-07-06').expect(409);
  });

  it('QA-16 allows the dates of a rejected or cancelled request', async () => {
    const rejected = await apply(world, 'employee', '2026-07-05', '2026-07-07');
    await decide(world, 'manager', rejected, 'reject').expect(200);
    const cancelled = await apply(world, 'employee', '2026-07-05', '2026-07-07');
    await world.as.employee.post(`/leave-requests/${cancelled}/cancel`).expect(200);
    await send('2026-07-05', '2026-07-07').expect(201);
  });

  it('QA-17 rejects a start date before today in Dhaka', async () => {
    expect(fields(await send('2026-06-13', '2026-06-15').expect(422))).toEqual(['start_date']);
  });

  it('QA-18 accepts a request starting today', async () => {
    await send('2026-06-14', '2026-06-14').expect(201);
  });

  it('QA-19 rejects an end date before the start date', async () => {
    expect(fields(await send('2026-07-07', '2026-07-05').expect(422))).toEqual(['end_date']);
  });

  it('QA-20 rejects a request that crosses the year end', async () => {
    const response = await send('2026-12-28', '2027-01-03').expect(422);
    expect(response.body.errors[0].message).toContain('one request for each year');
  });

  it('names every bad field and keeps nothing', async () => {
    const response = await world.as.employee.post('/leave-requests').send({ reason: '  ' }).expect(422);
    expect(fields(response)).toEqual(['leave_type', 'start_date', 'end_date', 'reason']);
    const unknownType = { ...body(world, '2026-07-05', '2026-07-05'), leave_type: '00000000-0000-4000-8000-000000000000' };
    expect(fields(await world.as.employee.post('/leave-requests').send(unknownType).expect(422))).toEqual(['leave_type']);
    expect(await world.prisma.leaveRequest.count()).toBe(0);
  });

  it('keeps only one of two overlapping requests sent at the same moment', async () => {
    const results = await Promise.all([send('2026-07-05', '2026-07-07'), send('2026-07-06', '2026-07-08')]);
    expect(results.map((r) => r.status).sort()).toEqual([201, 409]);
    expect(await world.prisma.leaveRequest.count()).toBe(1);
  });
});
