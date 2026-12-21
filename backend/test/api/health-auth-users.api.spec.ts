import request from 'supertest';
import { createTestApp, errorMessages, TestContext } from '../support/app';
import { DEMO_PASSWORD } from '../support/fake-prisma';

describe('API: health, login and users', () => {
  let ctx: TestContext;
  const http = () => request(ctx.app.getHttpServer());

  beforeAll(async () => {
    ctx = await createTestApp();
  });
  beforeEach(() => ctx.db.reset());
  afterAll(() => ctx.app.close());

  describe('GET /health', () => {
    it('health_ok: answers 200 with status ok and needs no login', async () => {
      const res = await http().get('/health');
      expect(res.status).toBe(200);
      expect(res.body).toEqual({ success: true, data: { status: 'ok' } });
    });

    it('health_database_down: answers 503 when the database does not answer', async () => {
      ctx.db.databaseDown = true;
      const res = await http().get('/health');
      expect(res.status).toBe(503);
      expect(res.body.success).toBe(false);
      expect(res.body.error.message).toBe('Database is not reachable');
    });
  });

  describe('POST /auth/login', () => {
    it('login_ok: right email and password return a token and the person without a password', async () => {
      const res = await http()
        .post('/auth/login')
        .send({ email: 'karim@acmeblooms.test', password: DEMO_PASSWORD });
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(typeof res.body.data.accessToken).toBe('string');
      expect(res.body.data.user).toEqual({
        id: ctx.db.userByName('Karim').id,
        name: 'Karim',
        email: 'karim@acmeblooms.test',
        role: 'SALESPERSON',
      });
    });

    it('login_email_is_trimmed_and_lowercased: " KARIM@acmeblooms.test " still logs in', async () => {
      const res = await http()
        .post('/auth/login')
        .send({ email: ' KARIM@acmeblooms.test ', password: DEMO_PASSWORD });
      expect(res.status).toBe(200);
    });

    it('login_wrong_password: answers 401 with one message for every kind of failure', async () => {
      const wrongPassword = await http()
        .post('/auth/login')
        .send({ email: 'karim@acmeblooms.test', password: 'wrong-password' });
      const unknownEmail = await http()
        .post('/auth/login')
        .send({ email: 'nobody@acmeblooms.test', password: DEMO_PASSWORD });
      expect(wrongPassword.status).toBe(401);
      expect(unknownEmail.status).toBe(401);
      expect(wrongPassword.body.error.message).toBe('Invalid email or password');
      expect(unknownEmail.body.error.message).toBe('Invalid email or password');
    });

    it('login_missing_password: answers 422 and names the password field', async () => {
      const res = await http().post('/auth/login').send({ email: 'karim@acmeblooms.test' });
      expect(res.status).toBe(422);
      expect(res.body.success).toBe(false);
      expect(errorMessages(res.body).join(' ')).toContain('password');
    });
  });

  describe('GET /users', () => {
    it('users_owner_ok: the owner gets everyone, sorted by name, with no password', async () => {
      const res = await http()
        .get('/users')
        .set('Authorization', await ctx.login('Shop Owner'));
      expect(res.status).toBe(200);
      expect(res.body.data.map((u: { name: string }) => u.name)).toEqual([
        'Karim',
        'Shop Owner',
        'Sumi',
      ]);
      expect(JSON.stringify(res.body)).not.toContain('password');
    });

    it('users_salesperson_forbidden: a salesperson gets 403', async () => {
      const res = await http()
        .get('/users')
        .set('Authorization', await ctx.login('Karim'));
      expect(res.status).toBe(403);
      expect(res.body.success).toBe(false);
    });

    it('users_without_token: answers 401', async () => {
      const res = await http().get('/users');
      expect(res.status).toBe(401);
      expect(res.body.error.statusCode).toBe(401);
    });

    it('users_bad_token: a token that was not signed by this app answers 401', async () => {
      const res = await http().get('/users').set('Authorization', 'Bearer not.a.token');
      expect(res.status).toBe(401);
    });
  });
});
