import { ConsoleLogger } from '@nestjs/common';
import { createWorld, emailOf, PASSWORD, World } from './helpers';

let world: World;
beforeAll(async () => {
  world = await createWorld();
});
afterAll(() => world.app.close());

describe('sign-in', () => {
  it('QA-01 signs in with the right password', async () => {
    const agent = world.anonymous();
    const response = await agent.post('/auth/login').send({ email: emailOf('employee'), password: PASSWORD }).expect(200);
    expect(response.body).toMatchObject({ role: 'EMPLOYEE', name: 'Rahima Begum' });
    expect(response.headers['set-cookie'][0]).toMatch(/HttpOnly/);
    expect(response.headers['set-cookie'][0]).toMatch(/SameSite=Strict/);
    await agent.get('/auth/me').expect(200);
  });

  it('QA-02 rejects a wrong password', async () => {
    const wrong = await world.anonymous().post('/auth/login').send({ email: emailOf('employee'), password: 'nope' });
    const unknown = await world.anonymous().post('/auth/login').send({ email: 'nobody@test.local', password: 'nope' });
    expect(wrong.status).toBe(401);
    expect(unknown.body).toEqual(wrong.body);
  });

  it('signs out by clearing the cookie', async () => {
    const agent = world.anonymous();
    await agent.post('/auth/login').send({ email: emailOf('employee'), password: PASSWORD }).expect(200);
    await agent.post('/auth/logout').expect(204);
    await agent.get('/auth/me').expect(401);
  });

  it('refuses a change request from another origin', async () => {
    await world.as.employee.post('/auth/logout').set('Origin', 'http://elsewhere.example').expect(403);
    await world.as.employee.get('/auth/me').expect(200);
  });

  it('logs no password, token, email or name', async () => {
    let output = '';
    const write = jest.spyOn(process.stdout, 'write').mockImplementation((text) => {
      output += String(text);
      return true;
    });
    world.app.useLogger(new ConsoleLogger());
    const login = await world.anonymous().post('/auth/login').send({ email: emailOf('employee'), password: PASSWORD });
    await world.as.hr.get('/leave-requests?scope=all&search=Rahima');
    write.mockRestore();

    const token = login.headers['set-cookie'][0].split(/[=;]/)[1];
    expect(output).toContain('POST /auth/login 200');
    for (const secret of [PASSWORD, token, emailOf('employee'), 'Rahima']) expect(output).not.toContain(secret);
  });
});
