/** Every endpoint once with good input and once with bad input. */
import { apply, body, createWorld, decide, emailOf, PASSWORD, World } from './helpers';

let world: World;
let approved: string;
let pending: string;
beforeAll(async () => {
  world = await createWorld();
  approved = await apply(world, 'employee', '2026-07-05', '2026-07-05');
  await decide(world, 'manager', approved, 'approve').expect(200);
  pending = await apply(world, 'employee', '2026-07-12', '2026-07-12');
});
afterAll(() => world.app.close());

const UNKNOWN = '00000000-0000-4000-8000-00000000abcd';

describe('endpoints', () => {
  it('QA-52 POST /auth/login good and bad input', async () => {
    const good = { email: emailOf('employee'), password: PASSWORD };
    await world.anonymous().post('/auth/login').send(good).expect(200);
    await world.anonymous().post('/auth/login').send({ ...good, password: 'x' }).expect(401);
    await world.anonymous().post('/auth/login').send({}).expect(422);
    await world.anonymous().post('/auth/login').set('Content-Type', 'application/json').send('{broken').expect(422);
  });

  it('QA-53 POST /auth/logout good and bad input', async () => {
    const agent = world.anonymous();
    await agent.post('/auth/logout').expect(401);
    await agent.post('/auth/login').send({ email: emailOf('bangla'), password: PASSWORD }).expect(200);
    await agent.post('/auth/logout').expect(204);
  });

  it('QA-70 POST /auth/password good and bad input', async () => {
    const same = { current_password: PASSWORD, new_password: `x-${PASSWORD}` };
    await world.as.outsider.post('/auth/password').send(same).expect(204);
    await world.as.outsider.post('/auth/password').send({}).expect(422);
  });

  it('QA-76 GET /profile good and bad input', async () => {
    await world.as.hr.get('/profile').expect(200);
    await world.anonymous().get('/profile').expect(401);
  });

  it('QA-77 POST /profile good and bad input', async () => {
    await world.as.hr.post('/profile').send({ phone: '01712345678' }).expect(200);
    await world.as.hr.post('/profile').send({ phone: 'none' }).expect(422);
  });

  it('QA-79 POST /profile/photo good and bad input', async () => {
    const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    await world.as.hr.post('/profile/photo').set('Content-Type', 'image/png').send(png).expect(204);
    await world.as.hr.post('/profile/photo').send({ photo: 'no' }).expect(422);
  });

  it('QA-78 GET /profile/photo good and bad input', async () => {
    await world.as.hr.get('/profile/photo').expect(200);
    await world.as.bangla.get('/profile/photo').expect(404);
  });

  it('QA-54 GET /auth/me good and bad input', async () => {
    await world.as.hr.get('/auth/me').expect(200);
    await world.anonymous().get('/auth/me').set('Cookie', 'session=not-a-token').expect(401);
  });

  it('QA-55 GET /leave-types good and bad input', async () => {
    const response = await world.as.employee.get('/leave-types').expect(200);
    expect(response.body.map((t: { name: string }) => t.name)).toEqual(['Annual', 'Casual', 'Sick']);
    await world.anonymous().get('/leave-types').expect(401);
  });

  it('QA-56 GET /balances good and bad input', async () => {
    await world.as.hr.get('/balances?scope=all&sort=-name&page=1&page_size=2').expect(200);
    await world.as.hr.get('/balances?year=abc').expect(422);
    await world.as.employee.get('/balances?scope=all').expect(403);
    await world.as.manager.get('/balances?scope=to-decide').expect(422);
    await world.as.hr.get('/balances?scope=all&search=a&search=b').expect(422);
  });

  it('QA-57 POST /leave-requests/preview good and bad input', async () => {
    const path = '/leave-requests/preview';
    await world.as.employee.post(path).send(body(world, '2026-07-19', '2026-07-19')).expect(200);
    await world.as.employee.post(path).send({ start_date: 'tomorrow' }).expect(422);
  });

  it('QA-58 POST /leave-requests good and bad input', async () => {
    await world.as.employee.post('/leave-requests').send(body(world, '2026-07-19', '2026-07-19')).expect(201);
    await world.as.employee.post('/leave-requests').send(body(world, '2026-07-19', '2026-07-19')).expect(409);
    await world.as.employee.post('/leave-requests').send([]).expect(422);
  });

  it('QA-59 GET /leave-requests good and bad input', async () => {
    await world.as.employee.get('/leave-requests?status=PENDING').expect(200);
    await world.as.employee.get('/leave-requests?page=-1').expect(422);
  });

  it('QA-60 GET /leave-requests/{id} good and bad input', async () => {
    const response = await world.as.employee.get(`/leave-requests/${pending}`).expect(200);
    expect(response.body).toMatchObject({ status: 'PENDING', leave_type: { name: 'Casual' }, decision: null });
    await world.as.employee.get(`/leave-requests/${UNKNOWN}`).expect(404);
  });

  it('QA-61 POST /leave-requests/{id}/approve good and bad input', async () => {
    const id = await apply(world, 'employee', '2026-07-26', '2026-07-26');
    await decide(world, 'manager', id, 'approve', '').expect(422);
    await decide(world, 'manager', id, 'approve').expect(200);
    await decide(world, 'manager', UNKNOWN, 'approve').expect(404);
  });

  it('QA-62 POST /leave-requests/{id}/reject good and bad input', async () => {
    const id = await apply(world, 'employee', '2026-08-02', '2026-08-02');
    await world.as.manager.post(`/leave-requests/${id}/reject`).send({ comment: 5 }).expect(422);
    await decide(world, 'manager', id, 'reject').expect(200);
    await decide(world, 'manager', id, 'reject').expect(409);
  });

  it('QA-63 POST /leave-requests/{id}/cancel good and bad input', async () => {
    const id = await apply(world, 'employee', '2026-08-09', '2026-08-09');
    await world.as.employee.post(`/leave-requests/${id}/cancel`).expect(200);
    await world.as.employee.post(`/leave-requests/${id}/cancel`).expect(409);
    await world.as.employee.post(`/leave-requests/${UNKNOWN}/cancel`).expect(404);
  });

  it('QA-64 GET /leave-requests/{id}/letter good and bad input', async () => {
    const good = await world.as.employee.get(`/leave-requests/${approved}/letter`).expect(200);
    expect(good.headers['content-type']).toContain('application/pdf');
    await world.as.employee.get(`/leave-requests/${pending}/letter`).expect(409);
    await world.as.employee.get(`/leave-requests/${UNKNOWN}/letter`).expect(404);
  });
});
