import { Role } from '@prisma/client';

/** The logged-in user as read from the JWT. */
export interface AuthUser {
  id: string;
  role: Role;
}
