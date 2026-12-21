import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../../src/app.module';
import { configureApp } from '../../src/app.setup';
import { PrismaService } from '../../src/prisma/prisma.service';
import { DEMO_PASSWORD, FakePrisma } from './fake-prisma';

export type PersonName = 'Shop Owner' | 'Karim' | 'Sumi';

export interface TestContext {
  app: INestApplication;
  db: FakePrisma;
  /** Log in as a demo person and return the Authorization header value. */
  login: (name: PersonName) => Promise<string>;
}

/** The real Nest app (guards, pipes, filter, interceptor) on top of the in-memory database. */
export async function createTestApp(): Promise<TestContext> {
  process.env.JWT_SECRET = 'api-test-signing-secret-not-used-anywhere-else';
  const db = new FakePrisma();
  db.reset();

  const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
    .overrideProvider(PrismaService)
    .useValue(db)
    .compile();
  const app = moduleRef.createNestApplication();
  configureApp(app);
  await app.init();

  const login = async (name: PersonName) => {
    const email = db.userByName(name).email;
    const res = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email, password: DEMO_PASSWORD });
    return `Bearer ${res.body.data.accessToken as string}`;
  };

  return { app, db, login };
}

/** The error message(s) of a failed answer, as one list. */
export function errorMessages(body: { error?: { message?: string | string[] } }): string[] {
  const message = body.error?.message ?? [];
  return Array.isArray(message) ? message : [message];
}
