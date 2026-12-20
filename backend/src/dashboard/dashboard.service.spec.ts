import { AuthUser } from '../common/auth.types';
import { PrismaService } from '../prisma/prisma.service';
import { DashboardService } from './dashboard.service';

const owner: AuthUser = { id: 'owner', role: 'OWNER' };
const karim: AuthUser = { id: 'karim', role: 'SALESPERSON' };

function setup(groups: unknown[]) {
  const prisma = { lead: { groupBy: jest.fn().mockResolvedValue(groups) } };
  return { prisma, service: new DashboardService(prisma as unknown as PrismaService) };
}

const group = (status: string, count: number, sum: string | null) => ({
  status,
  _count: { _all: count },
  _sum: { expectedAmount: sum === null ? null : { toString: () => sum } },
});

describe('DashboardService.stats', () => {
  it('dashboard_counts_and_totals: every stage shows count and total, 0 for an empty stage', async () => {
    const { service } = setup([
      group('NEW', 5, '100000'),
      group('PROPOSAL_SENT', 3, '140000.5'),
      group('WON', 2, '80000'),
    ]);
    expect(await service.stats(owner)).toEqual([
      { status: 'NEW', count: 5, totalExpectedAmount: '100000.00' },
      { status: 'PROPOSAL_SENT', count: 3, totalExpectedAmount: '140000.50' },
      { status: 'WON', count: 2, totalExpectedAmount: '80000.00' },
      { status: 'LOST', count: 0, totalExpectedAmount: '0.00' },
    ]);
  });

  it('a stage whose sum is null shows 0.00', async () => {
    const { service } = setup([group('NEW', 0, null)]);
    const stats = await service.stats(owner);
    expect(stats[0]).toEqual({ status: 'NEW', count: 0, totalExpectedAmount: '0.00' });
  });

  it('dashboard_money_is_exact: 0.10 + 0.20 is shown as exactly 0.30', async () => {
    const { service } = setup([group('NEW', 2, '0.3')]);
    expect((await service.stats(owner))[0].totalExpectedAmount).toBe('0.30');
  });

  it('dashboard_scoped_to_salesperson: a salesperson only counts their own leads', async () => {
    const { prisma, service } = setup([]);
    await service.stats(karim);
    expect(prisma.lead.groupBy.mock.calls[0][0].where).toEqual({ assignedToId: 'karim' });
  });

  it('the owner counts all leads', async () => {
    const { prisma, service } = setup([]);
    await service.stats(owner);
    expect(prisma.lead.groupBy.mock.calls[0][0].where).toEqual({});
  });
});
