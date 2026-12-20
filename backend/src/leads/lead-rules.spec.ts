import { LeadStatus } from '@prisma/client';
import { canMove, isClosed, isWaiting } from './lead-rules';

const DAY = 24 * 60 * 60 * 1000;
const now = new Date('2026-12-20T12:00:00Z');
const daysAgo = (days: number) => new Date(now.getTime() - days * DAY);

describe('pipeline moves', () => {
  it('new_to_proposal_ok', () => expect(canMove('NEW', 'PROPOSAL_SENT')).toBe(true));
  it('proposal_to_won_ok', () => expect(canMove('PROPOSAL_SENT', 'WON')).toBe(true));
  it('proposal_to_lost_ok', () => expect(canMove('PROPOSAL_SENT', 'LOST')).toBe(true));

  it('new_to_won_refused', () => expect(canMove('NEW', 'WON')).toBe(false));
  it('new_to_lost_refused', () => expect(canMove('NEW', 'LOST')).toBe(false));
  it('proposal_to_new_refused', () => expect(canMove('PROPOSAL_SENT', 'NEW')).toBe(false));

  it.each<[LeadStatus, LeadStatus]>([
    ['WON', 'NEW'],
    ['WON', 'PROPOSAL_SENT'],
    ['WON', 'LOST'],
    ['LOST', 'NEW'],
    ['LOST', 'PROPOSAL_SENT'],
    ['LOST', 'WON'],
  ])('closed lead %s cannot move to %s', (from, to) => {
    expect(canMove(from, to)).toBe(false);
  });

  it('only Won and Lost are closed', () => {
    expect(isClosed('WON')).toBe(true);
    expect(isClosed('LOST')).toBe(true);
    expect(isClosed('NEW')).toBe(false);
    expect(isClosed('PROPOSAL_SENT')).toBe(false);
  });
});

describe('Waiting', () => {
  it('waiting_after_seven_days: exactly 7 days is Waiting', () => {
    expect(isWaiting({ status: 'NEW', statusChangedAt: daysAgo(7) }, now)).toBe(true);
  });

  it('waiting_after_nine_days: 9 days is Waiting', () => {
    expect(isWaiting({ status: 'PROPOSAL_SENT', statusChangedAt: daysAgo(9) }, now)).toBe(true);
  });

  it('not_waiting_after_six_days: 6 days is not Waiting', () => {
    expect(isWaiting({ status: 'NEW', statusChangedAt: daysAgo(6) }, now)).toBe(false);
  });

  it('just under seven days is not Waiting', () => {
    const statusChangedAt = new Date(daysAgo(7).getTime() + 1);
    expect(isWaiting({ status: 'NEW', statusChangedAt }, now)).toBe(false);
  });

  it('closed_lead_never_waiting: a Won lead untouched for 30 days is not Waiting', () => {
    expect(isWaiting({ status: 'WON', statusChangedAt: daysAgo(30) }, now)).toBe(false);
    expect(isWaiting({ status: 'LOST', statusChangedAt: daysAgo(30) }, now)).toBe(false);
  });

  it('uses the current time when none is given', () => {
    expect(isWaiting({ status: 'NEW', statusChangedAt: new Date() })).toBe(false);
  });
});
