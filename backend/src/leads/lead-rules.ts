import { LeadStatus } from '@prisma/client';

export const WAITING_DAYS = 7;
const DAY_MS = 24 * 60 * 60 * 1000;

const ALLOWED_MOVES: Record<LeadStatus, LeadStatus[]> = {
  NEW: ['PROPOSAL_SENT'],
  PROPOSAL_SENT: ['WON', 'LOST'],
  WON: [],
  LOST: [],
};

export function isClosed(status: LeadStatus): boolean {
  return status === 'WON' || status === 'LOST';
}

export function canMove(from: LeadStatus, to: LeadStatus): boolean {
  return ALLOWED_MOVES[from].includes(to);
}

/**
 * A lead is Waiting when it is open and its last status move (or its creation)
 * was 7 or more days ago. Editing details does not reset the clock.
 */
export function isWaiting(
  lead: { status: LeadStatus; statusChangedAt: Date },
  now: Date = new Date(),
): boolean {
  if (isClosed(lead.status)) return false;
  return now.getTime() - lead.statusChangedAt.getTime() >= WAITING_DAYS * DAY_MS;
}
