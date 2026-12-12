/** The decision service on its own: the database and the other services are stand-ins. */
import { ApprovalService } from '../../src/approval/approval.service';
import { BalancesService } from '../../src/balances/balances.service';
import { AppError } from '../../src/common/errors';
import { Person } from '../../src/domain/permissions';
import { RequestAccessService } from '../../src/leave-requests/request-access.service';
import { PrismaService } from '../../src/prisma.service';

const manager: Person = { id: 'manager', role: 'LINE_MANAGER', managerId: null };
const request = { id: 'request', requester: { id: 'employee', managerId: 'manager' } };

function setUp() {
  const prisma = { $transaction: jest.fn() };
  const access = { findVisible: jest.fn().mockResolvedValue(request) };
  const service = new ApprovalService(
    prisma as unknown as PrismaService,
    {} as BalancesService,
    access as unknown as RequestAccessService,
  );
  return { service, prisma };
}

const blank: [string, unknown][] = [
  ['no body', undefined],
  ['no comment', {}],
  ['an empty comment', { comment: '' }],
  ['a comment of spaces', { comment: '   ' }],
  ['a comment that is not text', { comment: 7 }],
];

describe.each(['APPROVED', 'REJECTED'] as const)('BR-11 a comment is mandatory to record %s', (outcome) => {
  it.each(blank)('refuses %s and saves nothing', async (_name, body) => {
    const { service, prisma } = setUp();
    const failure = await service.decide(manager, 'request', outcome, body).catch((error: unknown) => error);
    expect(failure).toBeInstanceOf(AppError);
    expect((failure as AppError).getStatus()).toBe(422);
    expect((failure as AppError).getResponse()).toMatchObject({ errors: [{ field: 'comment' }] });
    expect(prisma.$transaction).not.toHaveBeenCalled();
  });
});
