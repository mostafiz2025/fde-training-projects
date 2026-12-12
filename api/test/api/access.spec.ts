import { apply, createWorld, decide, World } from './helpers';

let world: World;
beforeAll(async () => {
  world = await createWorld();
});
afterAll(() => world.app.close());

const SOME_ID = '00000000-0000-4000-8000-00000000abcd';

describe('access', () => {
  it.each([
    ['get', '/auth/me'],
    ['post', '/auth/logout'],
    ['get', '/leave-types'],
    ['get', '/balances'],
    ['post', '/leave-requests/preview'],
    ['post', '/leave-requests'],
    ['get', '/leave-requests'],
    ['get', `/leave-requests/${SOME_ID}`],
    ['post', `/leave-requests/${SOME_ID}/approve`],
    ['post', `/leave-requests/${SOME_ID}/reject`],
    ['post', `/leave-requests/${SOME_ID}/cancel`],
  ] as const)('QA-03 rejects a call without sign-in: %s %s', async (method, path) => {
    await world.anonymous()[method](path).expect(401);
  });

  it('QA-04 forbids an employee from approving', async () => {
    const id = await apply(world, 'employee', '2026-07-05', '2026-07-05');
    await decide(world, 'employee', id, 'approve').expect(403);
    // The role is refused before any record is looked up.
    await decide(world, 'employee', SOME_ID, 'approve').expect(403);
  });

  it('QA-05 hides another team’s request', async () => {
    const id = await apply(world, 'outsider', '2026-07-05', '2026-07-05');
    await world.as.manager.get(`/leave-requests/${id}`).expect(404);
    await decide(world, 'manager', id, 'approve').expect(404);
    await world.as.employee.get(`/leave-requests/${id}`).expect(404);
    await world.as.manager.get('/leave-requests/not-an-id').expect(404);
  });

  it('refuses a list scope the role may not use', async () => {
    await world.as.employee.get('/leave-requests?scope=all').expect(403);
    await world.as.hr.get('/leave-requests?scope=team').expect(403);
    await world.as.manager.get('/balances?scope=all').expect(403);
    await world.as.employee.get('/balances?scope=team').expect(403);
    await world.as.manager.get('/balances?scope=everything').expect(422);
  });
});
