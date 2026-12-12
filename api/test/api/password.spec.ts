/** A signed-in person changes their own password. */
import { createWorld, emailOf, PASSWORD, World } from './helpers';

let world: World;
beforeAll(async () => {
  world = await createWorld();
});
afterAll(() => world.app.close());

const NEW_PASSWORD = `new-${PASSWORD}`;
const change = (current: unknown, next: unknown) =>
  world.as.employee.post('/auth/password').send({ current_password: current, new_password: next });
const signIn = (password: string) => world.anonymous().post('/auth/login').send({ email: emailOf('employee'), password });

describe('changing the password', () => {
  it.each([
    ['nothing', undefined, undefined, 'current_password'],
    ['a wrong current password', 'not-the-password', NEW_PASSWORD, 'current_password'],
    ['a short new password', PASSWORD, 'short', 'new_password'],
    ['a new password over 72 bytes', PASSWORD, 'x'.repeat(73), 'new_password'],
    ['the same password again', PASSWORD, PASSWORD, 'new_password'],
  ])('QA-67 refuses a wrong or weak password change: %s', async (_name, current, next, field) => {
    const response = await change(current, next).expect(422);
    expect(response.body.errors[0].field).toBe(field);
    await signIn(PASSWORD).expect(200);
  });

  it('QA-66 changes my password only with the current one', async () => {
    await change(PASSWORD, NEW_PASSWORD).expect(204);
    await signIn(PASSWORD).expect(401);
    await signIn(NEW_PASSWORD).expect(200);
  });

  it('needs a signed-in person', async () => {
    await world.anonymous().post('/auth/password').send({}).expect(401);
  });
});
