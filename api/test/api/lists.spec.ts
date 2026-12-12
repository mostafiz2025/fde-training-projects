import { apply, createWorld, decide, World } from './helpers';

let world: World;
let approved: string;
beforeAll(async () => {
  world = await createWorld();
  approved = await apply(world, 'employee', '2026-07-05', '2026-07-05');
  await apply(world, 'employee', '2026-07-12', '2026-07-12');
  await apply(world, 'employee', '2026-07-19', '2026-07-19');
  await decide(world, 'manager', approved, 'approve').expect(200);
});
afterAll(() => world.app.close());

interface Item {
  status: string;
  start_date: string;
}

describe('lists', () => {
  it('QA-41 lists my own requests with their status', async () => {
    const response = await world.as.employee.get('/leave-requests').expect(200);
    expect(response.body).toMatchObject({ total: 3, page: 1, page_size: 20 });
    expect(response.body.items.map((i: Item) => i.status).sort()).toEqual(['APPROVED', 'PENDING', 'PENDING']);
  });

  it('QA-42 filters and sorts my requests', async () => {
    const response = await world.as.employee.get('/leave-requests?status=PENDING&sort=start_date').expect(200);
    expect(response.body.items.map((i: Item) => i.start_date)).toEqual(['2026-07-12', '2026-07-19']);
  });

  it('QA-43 pages requests with a status filter', async () => {
    const response = await world.as.employee
      .get('/leave-requests?status=PENDING&sort=start_date&page=2&page_size=1')
      .expect(200);
    expect(response.body).toMatchObject({ total: 2, page: 2 });
    expect(response.body.items.map((i: Item) => i.start_date)).toEqual(['2026-07-19']);
  });

  it('puts pending requests first for the decision maker', async () => {
    const response = await world.as.manager.get('/leave-requests?scope=to-decide&sort=start_date').expect(200);
    expect(response.body.items.map((i: Item) => i.status)).toEqual(['PENDING', 'PENDING', 'APPROVED']);
  });

  it('refuses unknown list options', async () => {
    const response = await world.as.employee.get('/leave-requests?status=LOST&sort=name&page=0&page_size=500').expect(422);
    expect(response.body.errors.map((e: { field: string }) => e.field)).toEqual(['status', 'sort', 'page', 'page_size']);
  });
});
