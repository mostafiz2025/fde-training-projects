/** Each database constraint refuses a bad row, even when the service is bypassed. */
import { PrismaClient, RequestStatus } from '@prisma/client';

const prisma = new PrismaClient();
const date = (value: string) => new Date(`${value}T00:00:00Z`);
let employee: string;
let manager: string;
let casual: string;

beforeAll(async () => {
  await prisma.$executeRawUnsafe('TRUNCATE decision, leave_request, leave_balance, leave_type, app_user CASCADE');
  casual = (await prisma.leaveType.create({ data: { name: 'Casual', yearlyAllowance: 10 } })).id;
  const base = { passwordHash: 'not-a-real-hash' };
  manager = (await prisma.user.create({ data: { ...base, email: 'c-m@test.local', name: 'M', role: 'LINE_MANAGER' } })).id;
  employee = (
    await prisma.user.create({ data: { ...base, email: 'c-e@test.local', name: 'E', role: 'EMPLOYEE', managerId: manager } })
  ).id;
});

afterAll(() => prisma.$disconnect());

function addRequest(start: string, end: string, status: RequestStatus = 'PENDING', workingDays = 1) {
  return prisma.leaveRequest.create({
    data: {
      requesterId: employee,
      leaveTypeId: casual,
      startDate: date(start),
      endDate: date(end),
      workingDays,
      reason: 'x',
      status,
    },
  });
}

describe('database constraints', () => {
  it('user_manager_by_role: an employee needs a manager', async () => {
    const data = { email: 'c-x@test.local', name: 'X', role: 'EMPLOYEE' as const, passwordHash: 'h' };
    await expect(prisma.user.create({ data })).rejects.toThrow('user_manager_by_role');
  });

  it('balance_not_negative: a balance is never below zero', async () => {
    const data = { userId: employee, leaveTypeId: casual, year: 2026, daysLeft: -1 };
    await expect(prisma.leaveBalance.create({ data })).rejects.toThrow('balance_not_negative');
  });

  it('request_dates_ordered: the end is not before the start', async () => {
    await expect(addRequest('2026-05-10', '2026-05-09')).rejects.toThrow();
  });

  it('request_one_year: a request stays in one year', async () => {
    await expect(addRequest('2026-12-30', '2027-01-02')).rejects.toThrow('request_one_year');
  });

  it('request_working_days: working days are not negative', async () => {
    await expect(addRequest('2026-05-10', '2026-05-11', 'PENDING', -1)).rejects.toThrow('request_working_days');
  });

  it('request_no_overlap: pending and approved requests share no date', async () => {
    await addRequest('2026-07-01', '2026-07-03', 'APPROVED');
    await expect(addRequest('2026-07-03', '2026-07-05')).rejects.toThrow('request_no_overlap');
    await expect(addRequest('2026-07-01', '2026-07-03', 'REJECTED')).resolves.toBeDefined();
  });

  it('decision_comment_present and one decision per request', async () => {
    const { id } = await addRequest('2026-08-02', '2026-08-03', 'REJECTED');
    const data = { requestId: id, decidedById: manager, outcome: 'REJECTED' as const, comment: '   ' };
    await expect(prisma.decision.create({ data })).rejects.toThrow('decision_comment_present');
    await prisma.decision.create({ data: { ...data, comment: 'No' } });
    await expect(prisma.decision.create({ data: { ...data, comment: 'Again' } })).rejects.toThrow();
  });
});
