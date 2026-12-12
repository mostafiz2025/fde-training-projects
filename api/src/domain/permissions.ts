import { Status } from './request-rules';

export type Role = 'EMPLOYEE' | 'LINE_MANAGER' | 'HR_OFFICER';

export interface Person {
  id: string;
  role: Role;
  managerId: string | null;
}

export interface OwnedRequest {
  requesterId: string;
}

export function canView(user: Person, owner: Person): boolean {
  if (user.id === owner.id || user.role === 'HR_OFFICER') return true;
  return user.role === 'LINE_MANAGER' && owner.managerId === user.id;
}

/** Does this role ever decide requests? */
export function roleMayDecide(role: Role): boolean {
  return role !== 'EMPLOYEE';
}

/** Does this role ever cancel requests? */
export function roleMayCancel(role: Role): boolean {
  return role === 'EMPLOYEE';
}

/** BR-09 and BR-10. */
export function canDecide(user: Person, requester: Person): boolean {
  if (user.id === requester.id || !roleMayDecide(user.role)) return false;
  if (user.role === 'HR_OFFICER') return requester.role === 'LINE_MANAGER';
  return requester.managerId === user.id;
}

/** BR-12, apart from the status check. */
export function canCancel(user: Person, request: OwnedRequest): boolean {
  return roleMayCancel(user.role) && request.requesterId === user.id;
}

export function canDownloadLetter(user: Person, request: OwnedRequest): boolean {
  return request.requesterId === user.id;
}

export function isPending(status: Status): boolean {
  return status === 'PENDING';
}
