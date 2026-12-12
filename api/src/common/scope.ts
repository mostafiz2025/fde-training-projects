import type { Prisma } from '@prisma/client';
import { Person, Role } from '../domain/permissions';
import { forbidden } from './errors';

export const SCOPE_ROLES = {
  mine: ['EMPLOYEE', 'LINE_MANAGER', 'HR_OFFICER'],
  'to-decide': ['LINE_MANAGER', 'HR_OFFICER'],
  team: ['LINE_MANAGER'],
  all: ['HR_OFFICER'],
} satisfies Record<string, Role[]>;

export type Scope = keyof typeof SCOPE_ROLES;

/** The people whose records a scope returns, limited to what the role may see. */
export function scopeFilter(user: Person, scope: Scope): Prisma.UserWhereInput {
  if (!(SCOPE_ROLES[scope] as Role[]).includes(user.role)) throw forbidden();
  switch (scope) {
    case 'mine':
      return { id: user.id };
    case 'team':
      return { managerId: user.id };
    case 'to-decide':
      return user.role === 'HR_OFFICER' ? { role: 'LINE_MANAGER' } : { managerId: user.id };
    case 'all':
      return {};
  }
}

export function nameFilter(search: string): Prisma.UserWhereInput {
  return search ? { name: { contains: search, mode: 'insensitive' } } : {};
}
