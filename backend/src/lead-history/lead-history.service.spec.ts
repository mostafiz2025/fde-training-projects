import { PrismaService } from '../prisma/prisma.service';
import { LeadHistoryService } from './lead-history.service';

function setup() {
  const prisma = {
    leadHistory: { create: jest.fn().mockReturnValue('row'), findMany: jest.fn() },
    leadChange: { createMany: jest.fn().mockReturnValue('rows'), findMany: jest.fn() },
  };
  return { prisma, service: new LeadHistoryService(prisma as unknown as PrismaService) };
}

describe('LeadHistoryService', () => {
  it('edit_rows_one_per_changed_field: each change becomes one row with who made it', () => {
    const { prisma, service } = setup();
    const result = service.editEntries('lead-1', 'karim', [
      { field: 'note', oldValue: null, newValue: 'call back' },
      { field: 'phone', oldValue: '+8801711000000', newValue: '+8801812345678' },
    ]);
    expect(result).toBe('rows');
    expect(prisma.leadChange.createMany).toHaveBeenCalledWith({
      data: [
        {
          leadId: 'lead-1',
          changedById: 'karim',
          field: 'note',
          oldValue: null,
          newValue: 'call back',
        },
        {
          leadId: 'lead-1',
          changedById: 'karim',
          field: 'phone',
          oldValue: '+8801711000000',
          newValue: '+8801812345678',
        },
      ],
    });
  });

  it('edits_read_oldest_first: the edits of a lead come oldest first with the user name', async () => {
    const { prisma, service } = setup();
    prisma.leadChange.findMany.mockResolvedValue([]);
    await service.editsOf('lead-1');
    expect(prisma.leadChange.findMany).toHaveBeenCalledWith({
      where: { leadId: 'lead-1' },
      orderBy: { changedAt: 'asc' },
      include: { changedBy: { select: { id: true, name: true } } },
    });
  });

  it('status_history_row: a status change row names the old and new status', () => {
    const { prisma, service } = setup();
    service.entry('lead-1', 'karim', 'NEW', 'PROPOSAL_SENT');
    expect(prisma.leadHistory.create).toHaveBeenCalledWith({
      data: {
        leadId: 'lead-1',
        changedById: 'karim',
        oldStatus: 'NEW',
        newStatus: 'PROPOSAL_SENT',
      },
    });
  });

  it('status_history_read: the status history of a lead comes oldest first', async () => {
    const { prisma, service } = setup();
    prisma.leadHistory.findMany.mockResolvedValue([]);
    await service.forLead('lead-1');
    expect(prisma.leadHistory.findMany.mock.calls[0][0].orderBy).toEqual({ changedAt: 'asc' });
  });
});
