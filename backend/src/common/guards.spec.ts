import {
  ArgumentsHost,
  BadRequestException,
  ExecutionContext,
  ForbiddenException,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { of, lastValueFrom } from 'rxjs';
import { AllExceptionsFilter } from './all-exceptions.filter';
import { IS_PUBLIC_KEY, ROLES_KEY } from './decorators';
import { JwtAuthGuard } from './jwt-auth.guard';
import { ResponseInterceptor } from './response.interceptor';
import { RolesGuard } from './roles.guard';

function context(request: Record<string, unknown>): ExecutionContext {
  return {
    getHandler: () => 'handler',
    getClass: () => 'class',
    switchToHttp: () => ({ getRequest: () => request }),
  } as unknown as ExecutionContext;
}

function reflectorWith(values: Record<string, unknown>): Reflector {
  return { getAllAndOverride: (key: string) => values[key] } as unknown as Reflector;
}

describe('JwtAuthGuard', () => {
  const jwt = {
    verifyAsync: jest.fn().mockImplementation(async (token: string) => {
      if (token === 'good') return { sub: 'karim', role: 'SALESPERSON' };
      throw new Error('bad token');
    }),
  } as unknown as JwtService;

  it('a public route needs no token', async () => {
    const guard = new JwtAuthGuard(jwt, reflectorWith({ [IS_PUBLIC_KEY]: true }));
    await expect(guard.canActivate(context({ headers: {} }))).resolves.toBe(true);
  });

  it('a good token puts the user on the request', async () => {
    const guard = new JwtAuthGuard(jwt, reflectorWith({}));
    const request: Record<string, unknown> = { headers: { authorization: 'Bearer good' } };
    await expect(guard.canActivate(context(request))).resolves.toBe(true);
    expect(request.user).toEqual({ id: 'karim', role: 'SALESPERSON' });
  });

  it.each([undefined, 'Bearer', 'Basic good', 'Bearer bad'])(
    'a missing or bad token (%p) is 401',
    async (authorization) => {
      const guard = new JwtAuthGuard(jwt, reflectorWith({}));
      await expect(guard.canActivate(context({ headers: { authorization } }))).rejects.toThrow(
        UnauthorizedException,
      );
    },
  );
});

describe('RolesGuard', () => {
  it('users_salesperson_forbidden: a salesperson on an owner route is 403', () => {
    const guard = new RolesGuard(reflectorWith({ [ROLES_KEY]: ['OWNER'] }));
    const request = { user: { id: 'karim', role: 'SALESPERSON' } };
    expect(() => guard.canActivate(context(request))).toThrow(ForbiddenException);
  });

  it('users_owner_ok: the owner on an owner route passes', () => {
    const guard = new RolesGuard(reflectorWith({ [ROLES_KEY]: ['OWNER'] }));
    expect(guard.canActivate(context({ user: { id: 'o', role: 'OWNER' } }))).toBe(true);
  });

  it('a route with no role rule is open to any logged-in user', () => {
    const guard = new RolesGuard(reflectorWith({}));
    expect(guard.canActivate(context({ user: { id: 'k', role: 'SALESPERSON' } }))).toBe(true);
  });

  it('a public route skips the role check', () => {
    const guard = new RolesGuard(reflectorWith({ [IS_PUBLIC_KEY]: true, [ROLES_KEY]: ['OWNER'] }));
    expect(guard.canActivate(context({}))).toBe(true);
  });

  it('a role rule without a user is 403', () => {
    const guard = new RolesGuard(reflectorWith({ [ROLES_KEY]: ['OWNER'] }));
    expect(() => guard.canActivate(context({}))).toThrow(ForbiddenException);
  });
});

describe('ResponseInterceptor', () => {
  it('wraps the answer as { success: true, data }', async () => {
    const result = await lastValueFrom(
      new ResponseInterceptor().intercept(context({}), { handle: () => of({ a: 1 }) }),
    );
    expect(result).toEqual({ success: true, data: { a: 1 } });
  });
});

describe('AllExceptionsFilter', () => {
  function run(exception: unknown) {
    const json = jest.fn();
    const status = jest.fn().mockReturnValue({ json });
    const host = {
      switchToHttp: () => ({ getResponse: () => ({ status }) }),
    } as unknown as ArgumentsHost;
    new AllExceptionsFilter().catch(exception, host);
    return { status, json };
  }

  it('shows an HTTP error with its status and message', () => {
    const { status, json } = run(new ForbiddenException('nope'));
    expect(status).toHaveBeenCalledWith(403);
    expect(json).toHaveBeenCalledWith({
      success: false,
      error: { statusCode: 403, message: 'nope' },
    });
  });

  it('keeps the list of validation messages', () => {
    const { json } = run(new BadRequestException(['a is wrong', 'b is wrong']));
    expect(json.mock.calls[0][0].error.message).toEqual(['a is wrong', 'b is wrong']);
  });

  it('hides an unknown error behind a plain 500', () => {
    const { status, json } = run(new Error('secret detail'));
    expect(status).toHaveBeenCalledWith(500);
    expect(json.mock.calls[0][0].error.message).toBe('Internal server error');
  });
});
