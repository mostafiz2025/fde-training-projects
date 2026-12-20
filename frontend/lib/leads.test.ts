import { describe, expect, it } from 'vitest';
import { formatBdt, formatDate, formatDateTime, isClosed, nextStatuses, STAGES } from './leads';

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
