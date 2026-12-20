import { describe, expect, it } from 'vitest';
import {
  changedFields,
  describeValue,
  formatBdt,
  formatDate,
  formatDateTime,
  formFromLead,
  isClosed,
  nextStatuses,
  STAGES,
} from './leads';
import type { Lead } from './types';

const lead: Lead = {
  id: 'l1',
  customerName: 'Rina',
  phone: '+8801711000000',
  source: 'PHONE',
  note: null,
  expectedAmount: '50000.00',
  status: 'NEW',
  lostReason: null,
  assignedToId: 'karim',
  createdAt: '2026-12-01T00:00:00.000Z',
  updatedAt: '2026-12-01T00:00:00.000Z',
  statusChangedAt: '2026-12-01T00:00:00.000Z',
  isWaiting: false,
};

describe('nextStatuses', () => {
  it('new_to_proposal_ok: New offers Proposal sent only', () => {
    expect(nextStatuses('NEW')).toEqual(['PROPOSAL_SENT']);
  });

  it('proposal_to_won_or_lost: Proposal sent offers Won and Lost', () => {
    expect(nextStatuses('PROPOSAL_SENT')).toEqual(['WON', 'LOST']);
  });

  it('closed_lead_offers_nothing: Won and Lost offer no move', () => {
    expect(nextStatuses('WON')).toEqual([]);
    expect(nextStatuses('LOST')).toEqual([]);
  });
});

describe('isClosed', () => {
  it('only Won and Lost are closed', () => {
    expect(STAGES.filter(isClosed)).toEqual(['WON', 'LOST']);
  });
});

describe('formatBdt', () => {
  it('groups taka the Indian way', () => {
    expect(formatBdt('140000')).toBe('৳1,40,000.00');
    expect(formatBdt('50000.5')).toBe('৳50,000.50');
  });

  it('shows zero for a bad value', () => {
    expect(formatBdt('abc')).toBe('৳0.00');
  });
});

describe('formatDate', () => {
  it('shows day, short month and year', () => {
    expect(formatDate('2026-12-02T10:00:00Z')).toMatch(/02 Dec 2026/);
  });

  it('returns empty text for a bad date', () => {
    expect(formatDate('nope')).toBe('');
    expect(formatDateTime('nope')).toBe('');
  });

  it('adds the time to a date and time', () => {
    expect(formatDateTime('2026-12-03T11:20:00Z')).toMatch(/03 Dec 2026, \d{2}:\d{2}/);
  });
});

describe('edit form helpers', () => {
  it('form_starts_from_lead: the form holds the current values; only the owner has the assignee', () => {
    expect(formFromLead(lead, false)).toEqual({
      customerName: 'Rina',
      phone: '+8801711000000',
      source: 'PHONE',
      note: '',
      expectedAmount: '50000.00',
    });
    expect(formFromLead(lead, true).assignedToId).toBe('karim');
  });

  it('unchanged_form_sends_nothing: no edit means an empty body', () => {
    expect(changedFields(lead, formFromLead(lead, true))).toEqual({});
  });

  it('amount_50000_equals_50000_00: the same money typed differently is not a change', () => {
    const form = { ...formFromLead(lead, false), expectedAmount: '50000' };
    expect(changedFields(lead, form)).toEqual({});
  });

  it('only_changed_fields_are_sent: name, phone, source, note, amount and assignee', () => {
    const form = {
      customerName: ' Rina K ',
      phone: '01812-345678',
      source: 'WEBSITE' as const,
      note: 'call back',
      expectedAmount: '60000',
      assignedToId: 'sumi',
    };
    expect(changedFields(lead, form)).toEqual({
      customerName: 'Rina K',
      phone: '01812-345678',
      source: 'WEBSITE',
      note: 'call back',
      expectedAmount: '60000',
      assignedToId: 'sumi',
    });
  });

  it('values_read_like_the_screen: sources, money and empty values are shown in words', () => {
    expect(describeValue('source', 'FACEBOOK')).toBe('Facebook');
    expect(describeValue('source', 'OTHER')).toBe('OTHER');
    expect(describeValue('expectedAmount', '1000')).toBe('৳1,000.00');
    expect(describeValue('note', null)).toBe('—');
    expect(describeValue('note', '')).toBe('—');
    expect(describeValue('phone', '+8801711000000')).toBe('+8801711000000');
  });
});
