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
