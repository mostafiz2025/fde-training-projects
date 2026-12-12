/** Builds the application against the test database. No password is written here. */
import 'reflect-metadata';
import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import * as bcrypt from 'bcrypt';
import { randomBytes } from 'node:crypto';
import request from 'supertest';
import { AppModule } from '../../src/app.module';
import { configureApp } from '../../src/app.setup';
import { Clock } from '../../src/domain/clock';
import { dhakaDate, fromDateText } from '../../src/domain/dates';
import { Role } from '../../src/domain/permissions';
import { PrismaService } from '../../src/prisma.service';

process.env.JWT_SECRET ||= randomBytes(32).toString('hex');
process.env.WEB_ORIGIN ||= 'http://web:3000';
export const ORIGIN = process.env.WEB_ORIGIN;
export const PASSWORD = randomBytes(12).toString('hex');

/** Sunday 14 June 2026, late morning in Dhaka. */
export const NOW = new Date('2026-06-14T05:00:00Z');
export const YEAR = 2026;

class FixedClock extends Clock {
  now(): Date {
    return NOW;
  }

  today(): string {
    return dhakaDate(NOW);
  }
}

const PEOPLE = [
  { key: 'manager', name: 'Karim Uddin', role: 'LINE_MANAGER', boss: null },
  { key: 'otherManager', name: 'Farhana Islam', role: 'LINE_MANAGER', boss: null },
  { key: 'hr', name: 'Nasrin Akter', role: 'HR_OFFICER', boss: 'manager' },
  { key: 'employee', name: 'Rahima Begum', role: 'EMPLOYEE', boss: 'manager' },
  { key: 'bangla', name: 'মোঃ সাইফুল ইসলাম', role: 'EMPLOYEE', boss: 'manager' },
  { key: 'outsider', name: 'Jamal Hossain', role: 'EMPLOYEE', boss: 'otherManager' },
] as const;

export type Who = (typeof PEOPLE)[number]['key'];
export type Agent = ReturnType<typeof request.agent>;

export interface World {
  app: INestApplication;
  prisma: PrismaService;
  ids: Record<Who, string>;
  types: Record<'Casual' | 'Sick' | 'Annual', string>;
  as: Record<Who, Agent>;
  anonymous: () => Agent;
}

export const emailOf = (who: Who) => `${who.toLowerCase()}@test.local`;

export async function createApp(): Promise<INestApplication> {
  const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
    .overrideProvider(Clock)
    .useClass(FixedClock)
    .compile();
  const app = configureApp(moduleRef.createNestApplication());
  await app.init();
  return app;
}

export async function emptyDatabase(prisma: PrismaService): Promise<void> {
  await prisma.$executeRawUnsafe('TRUNCATE decision, leave_request, leave_balance, leave_type, app_user CASCADE');
}

async function addPeople(prisma: PrismaService): Promise<Record<Who, string>> {
  const passwordHash = await bcrypt.hash(PASSWORD, 4);
  const ids = {} as Record<Who, string>;
  for (const { key, name, role, boss } of PEOPLE) {
    const user = await prisma.user.create({
      data: { email: emailOf(key), name, role: role as Role, managerId: boss ? ids[boss] : null, passwordHash },
    });
    ids[key] = user.id;
  }
  return ids;
}

function agentFor(app: INestApplication): Agent {
  return request.agent(app.getHttpServer()).set('Origin', ORIGIN);
}

/** A clean database with every role signed in. */
export async function createWorld(): Promise<World> {
  const app = await createApp();
  const prisma = app.get(PrismaService);
  await emptyDatabase(prisma);
  const types = {} as World['types'];
  for (const [name, yearlyAllowance] of [['Casual', 10], ['Sick', 14], ['Annual', 15]] as const) {
    types[name] = (await prisma.leaveType.create({ data: { name, yearlyAllowance } })).id;
  }
  const ids = await addPeople(prisma);
  const as = {} as Record<Who, Agent>;
  for (const { key } of PEOPLE) {
    as[key] = agentFor(app);
    await as[key].post('/auth/login').send({ email: emailOf(key), password: PASSWORD }).expect(200);
  }
  return { app, prisma, ids, types, as, anonymous: () => agentFor(app) };
}

export async function clearRequests({ prisma }: World): Promise<void> {
  await prisma.$executeRawUnsafe('TRUNCATE decision, leave_request, leave_balance CASCADE');
}

export function body(world: World, start: string, end: string, reason = 'Family visit') {
  return { leave_type: world.types.Casual, start_date: start, end_date: end, reason };
}

/** Sends a Casual leave request that must be accepted, and returns its id. */
export async function apply(world: World, who: Who, start: string, end: string): Promise<string> {
  const response = await world.as[who].post('/leave-requests').send(body(world, start, end)).expect(201);
  return response.body.id;
}

export function decide(world: World, who: Who, id: string, action: 'approve' | 'reject', comment = 'ঠিক আছে') {
  return world.as[who].post(`/leave-requests/${id}/${action}`).send({ comment });
}

export async function setBalance(world: World, who: Who, daysLeft: number): Promise<void> {
  const key = { userId: world.ids[who], leaveTypeId: world.types.Casual, year: YEAR };
  await world.prisma.leaveBalance.upsert({
    where: { userId_leaveTypeId_year: key },
    create: { ...key, daysLeft },
    update: { daysLeft },
  });
}

export async function daysLeft(world: World, who: Who): Promise<number | undefined> {
  const row = await world.prisma.leaveBalance.findFirst({
    where: { userId: world.ids[who], leaveTypeId: world.types.Casual, year: YEAR },
  });
  return row?.daysLeft;
}

/** A request saved directly, for dates the API would no longer accept. */
export async function addPastRequest(world: World, who: Who, start: string, end: string, workingDays: number) {
  return world.prisma.leaveRequest.create({
    data: {
      requesterId: world.ids[who],
      leaveTypeId: world.types.Casual,
      startDate: fromDateText(start),
      endDate: fromDateText(end),
      workingDays,
      reason: 'Earlier request',
    },
  });
}
