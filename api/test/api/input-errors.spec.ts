/** Input that once answered 500. It is the sender's mistake, so it answers 422. */
import { apply, body, createWorld, decide, World } from './helpers';

let world: World;
beforeAll(async () => {
  world = await createWorld();
});
afterAll(() => world.app.close());

const LONE_SURROGATE = '\ud800';

function expectNoInternals(response: { text: string }) {
  expect(response.text).not.toMatch(/stack|node_modules|prisma|\.ts:|\.js:|\bat /i);
}

describe('input errors', () => {
  it('refuses a body of 200 KB', async () => {
    const tooLarge = body(world, '2026-07-05', '2026-07-05', 'x'.repeat(200 * 1024));
    const response = await world.as.employee.post('/leave-requests').send(tooLarge).expect(422);
    expect(response.body.message).toBe('The request could not be read.');
    expectNoInternals(response);
  });

  it.each([LONE_SURROGATE, 'Trip \udc00 home'])('refuses a reason with half of a surrogate pair', async (reason) => {
    const sent = body(world, '2026-07-05', '2026-07-05', reason);
    const response = await world.as.employee.post('/leave-requests').send(sent).expect(422);
    expect(response.body.errors).toEqual([expect.objectContaining({ field: 'reason' })]);
    expectNoInternals(response);
  });

  it('refuses such a comment and sign-in', async () => {
    const id = await apply(world, 'employee', '2026-07-12', '2026-07-12');
    const comment = await decide(world, 'manager', id, 'approve', LONE_SURROGATE).expect(422);
    const login = { email: LONE_SURROGATE, password: LONE_SURROGATE };
    const signIn = await world.anonymous().post('/auth/login').send(login).expect(422);
    for (const response of [comment, signIn]) expectNoInternals(response);
  });

  it('keeps a whole surrogate pair, such as an emoji', async () => {
    const sent = body(world, '2026-07-19', '2026-07-19', 'ছুটি 🌴');
    const response = await world.as.employee.post('/leave-requests').send(sent).expect(201);
    expect(response.body.reason).toBe('ছুটি 🌴');
  });
});
