import {
  UnprocessableEntityException,
  ConflictException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { AuthUser } from '../common/auth.types';
import { LeadHistoryService } from '../lead-history/lead-history.service';
import { PrismaService } from '../prisma/prisma.service';
import { CreateLeadDto } from './dto/create-lead.dto';
import { LeadsService, toLeadView } from './leads.service';

const karim: AuthUser = { id: 'karim', role: 'SALESPERSON' };
const sumi: AuthUser = { id: 'sumi', role: 'SALESPERSON' };
const owner: AuthUser = { id: 'owner', role: 'OWNER' };

function makeLead(overrides: Record<string, unknown> = {}) {
  return {
    id: 'lead-1',
    customerName: 'Rina',
    phone: '+8801711000000',
    source: 'PHONE',
    note: null,
    expectedAmount: { toString: () => '50000.00' },
    status: 'NEW',
    lostReason: null,
    assignedToId: 'karim',
    createdAt: new Date(),
    updatedAt: new Date(),
    statusChangedAt: new Date(),
    ...overrides,
  } as never;
}

const NEWEST_FIRST = [{ createdAt: 'desc' }, { id: 'desc' }];

function setup() {
  const prisma = {
    user: { findUnique: jest.fn() },
    lead: {
      findUnique: jest.fn(),
      findMany: jest.fn().mockResolvedValue([]),
      count: jest.fn().mockResolvedValue(0),
      create: jest.fn(),
      update: jest.fn(),
    },
    $transaction: jest.fn(),
  };
  const history = {
    entry: jest.fn().mockReturnValue('history-insert'),
    forLead: jest.fn().mockResolvedValue([]),
    editEntries: jest.fn().mockReturnValue('edit-insert'),
    editsOf: jest.fn().mockResolvedValue([]),
  };
  const service = new LeadsService(
    prisma as unknown as PrismaService,
    history as unknown as LeadHistoryService,
  );
  return { prisma, history, service };
}

const dto = (overrides: Partial<CreateLeadDto> = {}): CreateLeadDto => ({
  customerName: ' Rina ',
  phone: '01711-000000',
  source: 'PHONE',
  expectedAmount: '50000',
  ...overrides,
});

describe('LeadsService.create', () => {
  it('create_lead_ok: a salesperson lead is stored normalized, New and assigned to them', async () => {
    const { prisma, service } = setup();
    prisma.lead.findUnique.mockResolvedValue(null);
    prisma.lead.create.mockResolvedValue(makeLead());

    const result = await service.create(karim, dto({ assignedToId: 'sumi' }));

    expect(prisma.lead.create).toHaveBeenCalledWith({
      data: {
        customerName: 'Rina',
        phone: '+8801711000000',
        source: 'PHONE',
        note: null,
        expectedAmount: '50000',
        assignedToId: 'karim',
      },
    });
    expect(result.expectedAmount).toBe('50000.00');
    expect(result.isWaiting).toBe(false);
  });

  it('salesperson_cannot_assign_other: the assignee sent by a salesperson is ignored', async () => {
    const { prisma, service } = setup();
    prisma.lead.findUnique.mockResolvedValue(null);
    prisma.lead.create.mockResolvedValue(makeLead());
    await service.create(karim, dto({ assignedToId: 'sumi' }));
    expect(prisma.user.findUnique).not.toHaveBeenCalled();
    expect(prisma.lead.create.mock.calls[0][0].data.assignedToId).toBe('karim');
  });

  it('owner_assigns_lead: the owner can assign a salesperson', async () => {
    const { prisma, service } = setup();
    prisma.user.findUnique.mockResolvedValue({ id: 'sumi', role: 'SALESPERSON' });
    prisma.lead.findUnique.mockResolvedValue(null);
    prisma.lead.create.mockResolvedValue(makeLead({ assignedToId: 'sumi' }));
    await service.create(owner, dto({ assignedToId: 'sumi' }));
    expect(prisma.lead.create.mock.calls[0][0].data.assignedToId).toBe('sumi');
  });

  it('owner_needs_a_salesperson: the owner must choose an assignee', async () => {
    const { service } = setup();
    await expect(service.create(owner, dto())).rejects.toThrow(UnprocessableEntityException);
  });

  it('owner_cannot_assign_the_owner_or_a_missing_user', async () => {
    const { prisma, service } = setup();
    prisma.user.findUnique.mockResolvedValueOnce(null);
    await expect(service.create(owner, dto({ assignedToId: 'x' }))).rejects.toThrow(
      UnprocessableEntityException,
    );
    prisma.user.findUnique.mockResolvedValueOnce({ id: 'owner', role: 'OWNER' });
    await expect(service.create(owner, dto({ assignedToId: 'owner' }))).rejects.toThrow(
      UnprocessableEntityException,
    );
  });

  it('create_lead_invalid_phone: an invalid phone is refused with 400', async () => {
    const { prisma, service } = setup();
    await expect(service.create(karim, dto({ phone: 'abc123' }))).rejects.toThrow(
      UnprocessableEntityException,
    );
    expect(prisma.lead.create).not.toHaveBeenCalled();
  });

  it.each(['01711000000', '+8801711000000', '01711-000000'])(
    'duplicate_phone_refused: %s is refused when the number is stored',
    async (phone) => {
      const { prisma, service } = setup();
      prisma.lead.findUnique.mockResolvedValue(makeLead());
      await expect(service.create(karim, dto({ phone }))).rejects.toThrow(ConflictException);
      expect(prisma.lead.findUnique).toHaveBeenCalledWith({ where: { phone: '+8801711000000' } });
      expect(prisma.lead.create).not.toHaveBeenCalled();
    },
  );

  it('duplicate_phone_database_unique: a database unique error becomes 409', async () => {
    const { prisma, service } = setup();
    prisma.lead.findUnique.mockResolvedValue(null);
    prisma.lead.create.mockRejectedValue(
      new Prisma.PrismaClientKnownRequestError('unique', { code: 'P2002', clientVersion: 'x' }),
    );
    await expect(service.create(karim, dto())).rejects.toThrow(ConflictException);
  });

  it('other database errors are not hidden', async () => {
    const { prisma, service } = setup();
    prisma.lead.findUnique.mockResolvedValue(null);
    prisma.lead.create.mockRejectedValue(new Error('boom'));
    await expect(service.create(karim, dto())).rejects.toThrow('boom');
  });
});

describe('LeadsService visibility', () => {
  it('salesperson_cannot_open_other_lead: Sumi gets 404 for Karim lead', async () => {
    const { prisma, service } = setup();
    prisma.lead.findUnique.mockResolvedValue(makeLead());
    await expect(service.findOne(sumi, 'lead-1')).rejects.toThrow(NotFoundException);
  });

  it('a missing lead is 404', async () => {
    const { prisma, service } = setup();
    prisma.lead.findUnique.mockResolvedValue(null);
    await expect(service.findOne(owner, 'nope')).rejects.toThrow(NotFoundException);
  });

  it('owner_sees_all: the owner opens any lead', async () => {
    const { prisma, service } = setup();
    prisma.lead.findUnique.mockResolvedValue(makeLead());
    await expect(service.findOne(owner, 'lead-1')).resolves.toMatchObject({ id: 'lead-1' });
  });

  it('lead_details_show_dates: the owner of the lead sees dates and isWaiting', async () => {
    const { prisma, service } = setup();
    prisma.lead.findUnique.mockResolvedValue(makeLead());
    const result = await service.findOne(karim, 'lead-1');
    expect(result).toHaveProperty('createdAt');
    expect(result).toHaveProperty('updatedAt');
    expect(result).toHaveProperty('isWaiting', false);
  });

  it('salesperson_list_only_own: a salesperson list is filtered by assignee', async () => {
    const { prisma, service } = setup();
    await service.list(sumi);
    expect(prisma.lead.findMany).toHaveBeenCalledWith({
      where: { assignedToId: 'sumi' },
      orderBy: NEWEST_FIRST,
      skip: 0,
      take: 20,
    });
  });

  it('owner_sees_all: the owner list has no assignee filter', async () => {
    const { prisma, service } = setup();
    await service.list(owner);
    expect(prisma.lead.findMany).toHaveBeenCalledWith({
      where: {},
      orderBy: NEWEST_FIRST,
      skip: 0,
      take: 20,
    });
  });

  it('history_visible_to_assignee_and_owner: others get 404', async () => {
    const { prisma, history, service } = setup();
    prisma.lead.findUnique.mockResolvedValue(makeLead());
    await service.historyOf(karim, 'lead-1');
    await service.historyOf(owner, 'lead-1');
    expect(history.forLead).toHaveBeenCalledTimes(2);
    await expect(service.historyOf(sumi, 'lead-1')).rejects.toThrow(NotFoundException);
  });
});

describe('LeadsService.list search', () => {
  it('search_by_name: a text searches the customer name, case-insensitive', async () => {
    const { prisma, service } = setup();
    await service.list(karim, { search: ' rin ' });
    expect(prisma.lead.findMany.mock.calls[0][0].where).toEqual({
      assignedToId: 'karim',
      OR: [{ customerName: { contains: 'rin', mode: 'insensitive' } }],
    });
  });

  it.each(['01711', '+8801711'])(
    'search_by_phone_part: %s also searches the phone digits',
    async (text) => {
      const { prisma, service } = setup();
      await service.list(karim, { search: text });
      expect(prisma.lead.findMany.mock.calls[0][0].where.OR).toContainEqual({
        phone: { contains: '1711' },
      });
    },
  );

  it('search_sorted_newest_first: results are ordered by creation date descending', async () => {
    const { prisma, service } = setup();
    await service.list(owner, { search: 'x' });
    expect(prisma.lead.findMany.mock.calls[0][0].orderBy).toEqual(NEWEST_FIRST);
  });

  it('an empty search returns the whole visible list', async () => {
    const { prisma, service } = setup();
    await service.list(owner, { search: '   ' });
    expect(prisma.lead.findMany.mock.calls[0][0].where).toEqual({});
  });
});

describe('LeadsService.list paging and filters', () => {
  it('first_page_by_default: page 1 with 20 leads, and the meta says how many there are', async () => {
    const { prisma, service } = setup();
    prisma.lead.count.mockResolvedValue(45);
    const result = await service.list(owner, {});
    expect(prisma.lead.findMany.mock.calls[0][0]).toMatchObject({ skip: 0, take: 20 });
    expect(result.meta).toEqual({ page: 1, pageSize: 20, total: 45, totalPages: 3 });
  });

  it('page_two_skips_the_first_page: page 2 of size 10 skips 10 leads', async () => {
    const { prisma, service } = setup();
    await service.list(owner, { page: 2, pageSize: 10 });
    expect(prisma.lead.findMany.mock.calls[0][0]).toMatchObject({ skip: 10, take: 10 });
  });

  it('empty_list_has_one_page: no leads still answers page 1 of 1', async () => {
    const { service } = setup();
    const result = await service.list(owner, {});
    expect(result.items).toEqual([]);
    expect(result.meta.totalPages).toBe(1);
  });

  it('filter_by_status_and_source: both filters go to the database query and the count', async () => {
    const { prisma, service } = setup();
    await service.list(karim, { status: 'WON', source: 'PHONE' });
    const where = { assignedToId: 'karim', status: 'WON', source: 'PHONE' };
    expect(prisma.lead.findMany.mock.calls[0][0].where).toEqual(where);
    expect(prisma.lead.count).toHaveBeenCalledWith({ where });
  });
});

describe('LeadsService.changeStatus', () => {
  function withLead(status: string, extra: Record<string, unknown> = {}) {
    const ctx = setup();
    ctx.prisma.lead.findUnique.mockResolvedValue(makeLead({ status, ...extra }));
    ctx.prisma.$transaction.mockResolvedValue([makeLead({ status: 'X' })]);
    return ctx;
  }

  it('new_to_proposal_ok: the status changes and one history row is written', async () => {
    const { prisma, history, service } = withLead('NEW');
    await service.changeStatus(karim, 'lead-1', { status: 'PROPOSAL_SENT' });
    expect(history.entry).toHaveBeenCalledWith('lead-1', 'karim', 'NEW', 'PROPOSAL_SENT');
    expect(prisma.lead.update).toHaveBeenCalledWith({
      where: { id: 'lead-1' },
      data: { status: 'PROPOSAL_SENT', lostReason: null, statusChangedAt: expect.any(Date) },
    });
    expect(prisma.$transaction).toHaveBeenCalledTimes(1);
    expect(prisma.$transaction.mock.calls[0][0]).toHaveLength(2);
  });

  it('proposal_to_won_ok', async () => {
    const { history, service } = withLead('PROPOSAL_SENT');
    await service.changeStatus(karim, 'lead-1', { status: 'WON' });
    expect(history.entry).toHaveBeenCalledWith('lead-1', 'karim', 'PROPOSAL_SENT', 'WON');
  });

  it('lost_with_reason_ok: the reason is stored', async () => {
    const { prisma, service } = withLead('PROPOSAL_SENT');
    await service.changeStatus(karim, 'lead-1', { status: 'LOST', lostReason: ' Too expensive ' });
    expect(prisma.lead.update).toHaveBeenCalledWith({
      where: { id: 'lead-1' },
      data: { status: 'LOST', lostReason: 'Too expensive', statusChangedAt: expect.any(Date) },
    });
  });

  it.each([undefined, '', '   '])(
    'lost_without_reason_refused: reason %p is refused with 422 and nothing is written',
    async (lostReason) => {
      const { prisma, service } = withLead('PROPOSAL_SENT');
      await expect(
        service.changeStatus(karim, 'lead-1', { status: 'LOST', lostReason }),
      ).rejects.toThrow(UnprocessableEntityException);
      expect(prisma.$transaction).not.toHaveBeenCalled();
    },
  );

  it.each([
    ['NEW', 'WON'],
    ['NEW', 'LOST'],
    ['PROPOSAL_SENT', 'NEW'],
  ])('%s to %s is refused with 409 and writes no history', async (from, to) => {
    const { prisma, history, service } = withLead(from);
    await expect(
      service.changeStatus(karim, 'lead-1', { status: to as never, lostReason: 'x' }),
    ).rejects.toThrow(ConflictException);
    expect(prisma.$transaction).not.toHaveBeenCalled();
    expect(history.entry).not.toHaveBeenCalled();
  });

  it.each(['WON', 'LOST'])(
    'closed lead immutable: a %s lead cannot change (409), no history',
    async (status) => {
      const { prisma, history, service } = withLead(status);
      await expect(
        service.changeStatus(karim, 'lead-1', { status: 'PROPOSAL_SENT' }),
      ).rejects.toThrow(ConflictException);
      expect(prisma.$transaction).not.toHaveBeenCalled();
      expect(history.entry).not.toHaveBeenCalled();
    },
  );

  it('salesperson_cannot_open_other_lead: Sumi cannot change Karim lead', async () => {
    const { prisma, service } = withLead('NEW');
    await expect(service.changeStatus(sumi, 'lead-1', { status: 'PROPOSAL_SENT' })).rejects.toThrow(
      NotFoundException,
    );
    expect(prisma.$transaction).not.toHaveBeenCalled();
  });

  it('history_rolls_back_with_change: a failing transaction surfaces the error', async () => {
    const { prisma, service } = withLead('NEW');
    prisma.$transaction.mockRejectedValue(new Error('insert failed'));
    await expect(
      service.changeStatus(karim, 'lead-1', { status: 'PROPOSAL_SENT' }),
    ).rejects.toThrow('insert failed');
  });
});

describe('LeadsService.update', () => {
  const amount = (text: string) => ({ toString: () => text });
  function withOpenLead(overrides: Record<string, unknown> = {}) {
    const ctx = setup();
    ctx.prisma.lead.findUnique.mockResolvedValue(
      makeLead({ expectedAmount: amount('50000.00'), ...overrides }),
    );
    ctx.prisma.$transaction.mockImplementation(async () => [makeLead({ customerName: 'Rina K' })]);
    return ctx;
  }

  it('edit_own_lead_ok: a salesperson edits details and one row per changed field is written', async () => {
    const { prisma, history, service } = withOpenLead();
    await service.update(karim, 'lead-1', {
      customerName: ' Rina K ',
      source: 'FACEBOOK',
      expectedAmount: '60000',
    });
    expect(prisma.lead.update).toHaveBeenCalledWith({
      where: { id: 'lead-1' },
      data: { customerName: 'Rina K', source: 'FACEBOOK', expectedAmount: '60000' },
    });
    expect(history.editEntries).toHaveBeenCalledWith('lead-1', 'karim', [
      { field: 'customerName', oldValue: 'Rina', newValue: 'Rina K' },
      { field: 'source', oldValue: 'PHONE', newValue: 'FACEBOOK' },
      { field: 'expectedAmount', oldValue: '50000.00', newValue: '60000.00' },
    ]);
    expect(prisma.$transaction).toHaveBeenCalledTimes(1);
  });

  it('edit_unchanged_values_writes_nothing: same values give no update and no history row', async () => {
    const { prisma, history, service } = withOpenLead();
    await service.update(karim, 'lead-1', {
      customerName: 'Rina',
      phone: '01711-000000',
      expectedAmount: '50000.0',
    });
    expect(prisma.$transaction).not.toHaveBeenCalled();
    expect(history.editEntries).not.toHaveBeenCalled();
  });

  it('edit_won_lead_refused: a Won lead cannot be edited', async () => {
    const { service } = withOpenLead({ status: 'WON' });
    await expect(service.update(karim, 'lead-1', { note: 'x' })).rejects.toThrow(ConflictException);
  });

  it('edit_lost_lead_refused: a Lost lead cannot be edited', async () => {
    const { service } = withOpenLead({ status: 'LOST' });
    await expect(service.update(owner, 'lead-1', { note: 'x' })).rejects.toThrow(ConflictException);
  });

  it('edit_other_salesperson_lead_404: a salesperson cannot edit another salesperson lead', async () => {
    const { service } = withOpenLead();
    await expect(service.update(sumi, 'lead-1', { note: 'x' })).rejects.toThrow(NotFoundException);
  });

  it('salesperson_cannot_reassign: only the owner may send assignedToId', async () => {
    const { service } = withOpenLead();
    await expect(service.update(karim, 'lead-1', { assignedToId: 'sumi' })).rejects.toThrow(
      ForbiddenException,
    );
  });

  it('owner_reassigns_lead: the owner can move a lead to another salesperson', async () => {
    const { prisma, history, service } = withOpenLead();
    prisma.user.findUnique.mockResolvedValue({ id: 'sumi', role: 'SALESPERSON' });
    await service.update(owner, 'lead-1', { assignedToId: 'sumi' });
    expect(history.editEntries).toHaveBeenCalledWith('lead-1', 'owner', [
      { field: 'assignedToId', oldValue: 'karim', newValue: 'sumi' },
    ]);
  });

  it('owner_cannot_assign_to_owner: the new assignee must be a salesperson', async () => {
    const { prisma, service } = withOpenLead();
    prisma.user.findUnique.mockResolvedValue({ id: 'owner', role: 'OWNER' });
    await expect(service.update(owner, 'lead-1', { assignedToId: 'owner' })).rejects.toThrow(
      UnprocessableEntityException,
    );
  });

  it('edit_phone_normalized: a new phone is stored in the normal form', async () => {
    const { prisma, history, service } = withOpenLead();
    prisma.lead.findUnique.mockResolvedValueOnce(makeLead({ expectedAmount: amount('50000.00') }));
    prisma.lead.findUnique.mockResolvedValueOnce(null);
    await service.update(karim, 'lead-1', { phone: '01812-345678' });
    expect(history.editEntries).toHaveBeenCalledWith('lead-1', 'karim', [
      { field: 'phone', oldValue: '+8801711000000', newValue: '+8801812345678' },
    ]);
  });

  it('edit_invalid_phone_refused: a bad phone is 400', async () => {
    const { service } = withOpenLead();
    await expect(service.update(karim, 'lead-1', { phone: 'abc123' })).rejects.toThrow(
      UnprocessableEntityException,
    );
  });

  it('edit_duplicate_phone_refused: a phone used by another lead is 409', async () => {
    const { prisma, service } = withOpenLead();
    prisma.lead.findUnique.mockResolvedValueOnce(makeLead({ expectedAmount: amount('50000.00') }));
    prisma.lead.findUnique.mockResolvedValueOnce(makeLead({ id: 'lead-2' }));
    await expect(service.update(karim, 'lead-1', { phone: '01812-345678' })).rejects.toThrow(
      ConflictException,
    );
  });

  it('edit_duplicate_phone_database_unique: a database unique error becomes 409', async () => {
    const { prisma, service } = withOpenLead();
    prisma.$transaction.mockRejectedValue(
      new Prisma.PrismaClientKnownRequestError('dup', { code: 'P2002', clientVersion: 'x' }),
    );
    await expect(service.update(karim, 'lead-1', { note: 'new' })).rejects.toThrow(
      ConflictException,
    );
  });

  it('edit_rolls_back_with_history: a failing transaction surfaces the error', async () => {
    const { prisma, service } = withOpenLead();
    prisma.$transaction.mockRejectedValue(new Error('insert failed'));
    await expect(service.update(karim, 'lead-1', { note: 'new' })).rejects.toThrow('insert failed');
  });

  it('editing_does_not_reset_waiting: statusChangedAt is not part of an edit', async () => {
    const { prisma, service } = withOpenLead();
    await service.update(karim, 'lead-1', { note: 'call back' });
    expect(prisma.lead.update.mock.calls[0][0].data).not.toHaveProperty('statusChangedAt');
  });

  it('edits_visible_to_assignee: reading edits checks that the lead is visible', async () => {
    const { service } = withOpenLead();
    await expect(service.editsOf(sumi, 'lead-1')).rejects.toThrow(NotFoundException);
    await expect(service.editsOf(karim, 'lead-1')).resolves.toEqual([]);
  });
});

describe('toLeadView', () => {
  it('status_change_resets_waiting: a lead updated now is not Waiting; an old open lead is', () => {
    const old = makeLead({ statusChangedAt: new Date(Date.now() - 9 * 24 * 60 * 60 * 1000) });
    expect(toLeadView(old).isWaiting).toBe(true);
    expect(toLeadView(makeLead()).isWaiting).toBe(false);
  });
});
