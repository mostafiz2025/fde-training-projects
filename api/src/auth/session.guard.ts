import { CanActivate, createParamDecorator, ExecutionContext, Injectable, SetMetadata } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import type { Request } from 'express';
import { unauthorized } from '../common/errors';
import { Person } from '../domain/permissions';
import { PrismaService } from '../prisma.service';

export const SESSION_COOKIE = 'session';

export interface SessionUser extends Person {
  name: string;
  email: string;
}

const PUBLIC = 'public';
/** Marks the one route that needs no session: sign-in. */
export const Public = () => SetMetadata(PUBLIC, true);

export const CurrentUser = createParamDecorator(
  (_data: unknown, context: ExecutionContext): SessionUser => context.switchToHttp().getRequest().user,
);

/** Every other route needs a session. The role is read from the database each time. */
@Injectable()
export class SessionGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly jwt: JwtService,
    private readonly prisma: PrismaService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    if (this.reflector.get(PUBLIC, context.getHandler())) return true;
    const request = context.switchToHttp().getRequest<Request & { user?: SessionUser }>();
    const id = await this.userId(request.cookies?.[SESSION_COOKIE]);
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: { id: true, name: true, email: true, role: true, managerId: true },
    });
    if (!user) throw unauthorized();
    request.user = user;
    return true;
  }

  private async userId(token: unknown): Promise<string> {
    try {
      const { sub } = await this.jwt.verifyAsync<{ sub: string }>(String(token));
      return sub;
    } catch {
      throw unauthorized();
    }
  }
}
