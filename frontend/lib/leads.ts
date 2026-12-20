import type { EditForm, Lead, LeadEditBody, LeadSource, LeadStatus } from './types';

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

export const FIELD_LABELS: Record<string, string> = {
  customerName: 'Name',
  phone: 'Phone',
  source: 'Source',
  note: 'Note',
  expectedAmount: 'Expected amount',
  assignedToId: 'Assigned salesperson',
};

/** What the edit form changed: only the fields whose text differs from the lead. */
export function changedFields(lead: Lead, form: EditForm): LeadEditBody {
  const body: LeadEditBody = {};
  if (form.customerName.trim() !== lead.customerName) body.customerName = form.customerName.trim();
  if (form.phone.trim() !== lead.phone) body.phone = form.phone.trim();
  if (form.source !== lead.source) body.source = form.source;
  if (form.note !== (lead.note ?? '')) body.note = form.note;
  if (Number(form.expectedAmount) !== Number(lead.expectedAmount)) {
    body.expectedAmount = form.expectedAmount.trim();
  }
  if (form.assignedToId !== undefined && form.assignedToId !== lead.assignedToId) {
    body.assignedToId = form.assignedToId;
  }
  return body;
}

/** A stored edit value in words: sources and money read like the screen shows them. */
export function describeValue(field: string, value: string | null): string {
  if (value === null || value === '') return '—';
  if (field === 'source') return SOURCE_LABELS[value as LeadSource] ?? value;
  if (field === 'expectedAmount') return formatBdt(value);
  return value;
}

/** The edit form as it starts: the lead's current values. */
export function formFromLead(lead: Lead, isOwner: boolean): EditForm {
  return {
    customerName: lead.customerName,
    phone: lead.phone,
    source: lead.source,
    note: lead.note ?? '',
    expectedAmount: lead.expectedAmount,
    ...(isOwner ? { assignedToId: lead.assignedToId } : {}),
  };
}
