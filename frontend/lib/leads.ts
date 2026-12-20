import type { LeadSource, LeadStatus } from './types';

export const STATUS_LABELS: Record<LeadStatus, string> = {
  NEW: 'New',
  PROPOSAL_SENT: 'Proposal sent',
  WON: 'Won',
  LOST: 'Lost',
};

export const SOURCE_LABELS: Record<LeadSource, string> = {
  PHONE: 'Phone',
  FACEBOOK: 'Facebook',
  WEBSITE: 'Website',
};

export const STAGES: LeadStatus[] = ['NEW', 'PROPOSAL_SENT', 'WON', 'LOST'];

const NEXT_STATUSES: Record<LeadStatus, LeadStatus[]> = {
  NEW: ['PROPOSAL_SENT'],
  PROPOSAL_SENT: ['WON', 'LOST'],
  WON: [],
  LOST: [],
};

/** The moves the screen offers. The API enforces the same rules. */
export function nextStatuses(status: LeadStatus): LeadStatus[] {
  return NEXT_STATUSES[status];
}

export function isClosed(status: LeadStatus): boolean {
  return status === 'WON' || status === 'LOST';
}

/** Taka with Indian-style grouping, for example 140000 gives ৳1,40,000.00. */
export function formatBdt(amount: string): string {
  const value = Number(amount);
  if (!Number.isFinite(value)) return '৳0.00';
  return `৳${value.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function formatDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
}

export function formatDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return `${formatDate(iso)}, ${date.toLocaleTimeString('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
  })}`;
}
