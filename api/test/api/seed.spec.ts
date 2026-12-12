import { PrismaClient } from '@prisma/client';
import { randomBytes } from 'node:crypto';
import { seed } from '../../prisma/seed';

const prisma = new PrismaClient();
const password = randomBytes(12).toString('hex');
const now = new Date('2026-06-14T05:00:00Z');

beforeAll(() => prisma.$executeRawUnsafe('TRUNCATE decision, leave_request, leave_balance, leave_type, app_user CASCADE'));
afterAll(() => prisma.$disconnect());

async function snapshot() {
  return {
    users: await prisma.user.findMany({ orderBy: { email: 'asc' } }),
    balances: await prisma.leaveBalance.findMany({ orderBy: { id: 'asc' } }),
    requests: await prisma.leaveRequest.findMany({ orderBy: { id: 'asc' } }),
    decisions: await prisma.decision.count(),
  };
}

describe('seed data', () => {
  it('refuses a missing or example password', async () => {
    await expect(seed(prisma, undefined, now)).rejects.toThrow('SEED_PASSWORD');
    await expect(seed(prisma, 'change-me-seed-password', now)).rejects.toThrow('SEED_PASSWORD');
  });

  it('creates every role, Bangla and English names and sample requests', async () => {
    await seed(prisma, password, now);
    const { users, requests, decisions } = await snapshot();
    expect(new Set(users.map((u) => u.role))).toEqual(new Set(['EMPLOYEE', 'LINE_MANAGER', 'HR_OFFICER']));
    expect(users.some((u) => /[ঀ-৿]/.test(u.name))).toBe(true);
    expect(users.every((u) => !u.passwordHash.includes(password))).toBe(true);
    expect(requests.map((r) => r.status).sort()).toEqual(['APPROVED', 'PENDING', 'PENDING', 'REJECTED']);
    expect(decisions).toBe(2);
  });

  it('changes nothing when run again and resets no balance', async () => {
    await prisma.leaveBalance.updateMany({ data: { daysLeft: 1 } });
    const before = await snapshot();
    await seed(prisma, password, now);
    expect(await snapshot()).toEqual(before);
  });
});
