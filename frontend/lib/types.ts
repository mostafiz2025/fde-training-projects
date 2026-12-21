export type Role = 'OWNER' | 'SALESPERSON';
export type LeadStatus = 'NEW' | 'PROPOSAL_SENT' | 'WON' | 'LOST';
export type LeadSource = 'PHONE' | 'FACEBOOK' | 'WEBSITE';

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: Role;
}

export interface Lead {
  id: string;
  customerName: string;
  phone: string;
  source: LeadSource;
  note: string | null;
  /** Taka as a decimal string, never a floating-point number. */
  expectedAmount: string;
  status: LeadStatus;
  lostReason: string | null;
  assignedToId: string;
  createdAt: string;
  updatedAt: string;
  /** Last status move, or creation. The Waiting mark counts from here. */
  statusChangedAt: string;
  isWaiting: boolean;
}

export interface HistoryEntry {
  id: string;
  leadId: string;
  oldStatus: LeadStatus;
  newStatus: LeadStatus;
  changedAt: string;
  changedBy: { id: string; name: string };
}

/** One edited field of a lead, as the API returns it. */
export interface EditEntry {
  id: string;
  leadId: string;
  field: string;
  oldValue: string | null;
  newValue: string | null;
  changedAt: string;
  changedBy: { id: string; name: string };
}

export interface LeadEditBody {
  customerName?: string;
  phone?: string;
  source?: LeadSource;
  note?: string;
  expectedAmount?: string;
  assignedToId?: string;
}

/** The values the edit form holds while the person types. */
export interface EditForm {
  customerName: string;
  phone: string;
  source: LeadSource;
  note: string;
  expectedAmount: string;
  /** Only the owner has this field. */
  assignedToId?: string;
}

export interface StageStats {
  status: LeadStatus;
  count: number;
  totalExpectedAmount: string;
}

export interface UserSummary {
  id: string;
  name: string;
  email: string;
  role: Role;
}

/** One recent status move or field edit, as the dashboard activity feed returns it. */
export interface ActivityEntry {
  id: string;
  kind: 'STATUS' | 'EDIT';
  leadId: string;
  customerName: string;
  field: string;
  oldValue: string | null;
  newValue: string | null;
  changedAt: string;
  changedBy: { id: string; name: string };
}

export interface PageMeta {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}
