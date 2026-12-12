export type Role = 'EMPLOYEE' | 'LINE_MANAGER' | 'HR_OFFICER';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
}

export interface Profile {
  name: string;
  email: string;
  role: Role;
  manager: string | null;
  department: string | null;
  joining_date: string | null;
  phone: string | null;
  has_photo: boolean;
}

export const ROLE_NAME: Record<Role, string> = {
  EMPLOYEE: 'Employee',
  LINE_MANAGER: 'Line manager',
  HR_OFFICER: 'HR officer',
};

export interface LeaveType {
  id: string;
  name: string;
  /** Only in the list of leave types. */
  yearly_allowance?: number;
}

export interface LeaveRequest {
  id: string;
  requester: { id: string; name: string };
  leave_type: LeaveType;
  start_date: string;
  end_date: string;
  working_days: number;
  reason: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'CANCELLED';
  created_at: string;
  decision: { comment: string; decided_by: string; decided_at: string } | null;
  can_decide: boolean;
  can_cancel: boolean;
  can_download_letter: boolean;
}

export interface PersonBalances {
  user: { id: string; name: string };
  year: number;
  balances: { leave_type: LeaveType; days_left: number }[];
}

export interface Page<T> {
  items: T[];
  page: number;
  page_size: number;
  total: number;
}
