/**
 * Creates only what is missing. It never updates or deletes a row and never
 * resets a balance, so it is safe to run on every start.
 */
import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { countWorkingDays, dhakaDate, fromDateText, yearOf } from '../src/domain/dates';
import { LEAVE_TYPES, REQUESTS, SeedRequest, USERS } from './seed-data';

async function seedUsers(prisma: PrismaClient, password: string): Promise<Map<string, string>> {
  const ids = new Map<string, string>();
  for (const { manager, joined, ...user } of USERS) {
    const found = await prisma.user.findUnique({ where: { email: user.email } });
    const row =
      found ??
      (await prisma.user.create({
        data: {
          ...user,
          name: user.name.normalize('NFC'),
          joiningDate: fromDateText(joined),
          managerId: manager ? ids.get(manager) : null,
          passwordHash: await bcrypt.hash(password, 10),
        },
      }));
    ids.set(user.email, row.id);
  }
  return ids;
}

async function seedBalances(prisma: PrismaClient, userIds: string[], year: number): Promise<void> {
  const types = await prisma.leaveType.findMany();
  await prisma.leaveBalance.createMany({
    data: userIds.flatMap((userId) =>
      types.map((type) => ({ userId, leaveTypeId: type.id, year, daysLeft: type.yearlyAllowance })),
    ),
    skipDuplicates: true,
  });
}

async function seedRequest(prisma: PrismaClient, sample: SeedRequest, ids: Map<string, string>, year: number) {
  if (await prisma.leaveRequest.findUnique({ where: { id: sample.id } })) return;
  const type = await prisma.leaveType.findUniqueOrThrow({ where: { name: sample.leaveType } });
  const startDate = `${year}-${sample.start}`;
  const endDate = `${year}-${sample.end}`;
  const workingDays = countWorkingDays(startDate, endDate);
  const requesterId = ids.get(sample.email)!;
  const { decision } = sample;

  await prisma.$transaction(async (tx) => {
    await tx.leaveRequest.create({
      data: {
        id: sample.id,
        requesterId,
        leaveTypeId: type.id,
        startDate: fromDateText(startDate),
        endDate: fromDateText(endDate),
        workingDays,
        reason: sample.reason,
        status: decision?.outcome ?? 'PENDING',
      },
    });
    if (!decision) return;
    await tx.decision.create({
      data: { requestId: sample.id, decidedById: ids.get(decision.by)!, outcome: decision.outcome, comment: decision.comment },
    });
    if (decision.outcome === 'APPROVED') {
      await tx.leaveBalance.update({
        where: { userId_leaveTypeId_year: { userId: requesterId, leaveTypeId: type.id, year } },
        data: { daysLeft: { decrement: workingDays } },
      });
    }
  });
}

export async function seed(prisma: PrismaClient, password: string | undefined, now = new Date()): Promise<void> {
  if (!password || password.length < 8 || password.startsWith('change-me')) {
    throw new Error('Set SEED_PASSWORD to your own value of at least 8 characters.');
  }
  const year = yearOf(dhakaDate(now));
  for (const type of LEAVE_TYPES) {
    await prisma.leaveType.upsert({ where: { name: type.name }, create: type, update: {} });
  }
  const ids = await seedUsers(prisma, password);
  await seedBalances(prisma, [...ids.values()], year);
  for (const sample of REQUESTS) await seedRequest(prisma, sample, ids, year);
}

async function main(): Promise<void> {
  const prisma = new PrismaClient();
  try {
    await seed(prisma, process.env.SEED_PASSWORD);
  } finally {
    await prisma.$disconnect();
  }
}

if (require.main === module) {
  void main().catch((error: Error) => {
    console.error(`Seeding failed: ${error.message.split('\n')[0]}`);
    process.exit(1);
  });
}
