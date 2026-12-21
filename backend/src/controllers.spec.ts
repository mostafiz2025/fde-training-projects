import 'reflect-metadata';
import { ExecutionContext, ServiceUnavailableException } from '@nestjs/common';
import { ROUTE_ARGS_METADATA } from '@nestjs/common/constants';
import { AuthController } from './auth/auth.controller';
import { AuthService } from './auth/auth.service';
import { AuthUser } from './common/auth.types';
import { CurrentUser, IS_PUBLIC_KEY, ROLES_KEY } from './common/decorators';
import { DashboardController } from './dashboard/dashboard.controller';
import { DashboardService } from './dashboard/dashboard.service';
import { HealthController } from './health.controller';
import { LeadHistoryService } from './lead-history/lead-history.service';
import { LeadsController } from './leads/leads.controller';
import { LeadsService } from './leads/leads.service';
import { PrismaService } from './prisma/prisma.service';
import { UsersController } from './users/users.controller';
import { UsersService } from './users/users.service';

const user: AuthUser = { id: 'karim', role: 'SALESPERSON' };

describe('controllers pass the logged-in user to the services', () => {
  it('AuthController.login calls the service with email and password', () => {
    const login = jest.fn().mockReturnValue('result');
    const controller = new AuthController({ login } as unknown as AuthService);
    expect(controller.login({ email: 'a@b.test', password: 'pw' })).toBe('result');
    expect(login).toHaveBeenCalledWith('a@b.test', 'pw');
  });

  it('LeadsController hands every call to LeadsService with the user', () => {
    const service = {
      create: jest.fn(),
      list: jest.fn(),
      findOne: jest.fn(),
      changeStatus: jest.fn(),
      historyOf: jest.fn(),
      update: jest.fn(),
      editsOf: jest.fn(),
    };
    const controller = new LeadsController(service as unknown as LeadsService);
    const dto = { customerName: 'R' } as never;

    controller.create(user, dto);
    controller.list(user, { search: 'rin' });
    controller.findOne(user, 'id-1');
    controller.changeStatus(user, 'id-1', { status: 'WON' });
    controller.history(user, 'id-1');
    controller.update(user, 'id-1', { note: 'n' });
    controller.edits(user, 'id-1');

    expect(service.create).toHaveBeenCalledWith(user, dto);
    expect(service.list).toHaveBeenCalledWith(user, { search: 'rin' });
    expect(service.findOne).toHaveBeenCalledWith(user, 'id-1');
    expect(service.changeStatus).toHaveBeenCalledWith(user, 'id-1', { status: 'WON' });
    expect(service.historyOf).toHaveBeenCalledWith(user, 'id-1');
    expect(service.update).toHaveBeenCalledWith(user, 'id-1', { note: 'n' });
    expect(service.editsOf).toHaveBeenCalledWith(user, 'id-1');
  });

  it('DashboardController.stats calls the service with the user', () => {
    const stats = jest.fn();
    new DashboardController({ stats } as unknown as DashboardService).stats(user);
    expect(stats).toHaveBeenCalledWith(user);
  });

  it('DashboardController.activity calls the service with the user', () => {
    const activity = jest.fn();
    new DashboardController({ activity } as unknown as DashboardService).activity(user);
    expect(activity).toHaveBeenCalledWith(user);
  });

  it('UsersController.list calls the service', () => {
    const list = jest.fn();
    new UsersController({ list } as unknown as UsersService).list();
    expect(list).toHaveBeenCalled();
  });

  it('health_ok_when_database_answers: HealthController asks the database and answers ok', async () => {
    const queryRaw = jest.fn().mockResolvedValue([{ '?column?': 1 }]);
    const controller = new HealthController({ $queryRaw: queryRaw } as unknown as PrismaService);
    await expect(controller.check()).resolves.toEqual({ status: 'ok' });
    expect(queryRaw).toHaveBeenCalled();
  });

  it('health_503_when_database_down: HealthController answers 503 when the query fails', async () => {
    const queryRaw = jest.fn().mockRejectedValue(new Error('connection refused'));
    const controller = new HealthController({ $queryRaw: queryRaw } as unknown as PrismaService);
    await expect(controller.check()).rejects.toThrow(ServiceUnavailableException);
  });
});

describe('route rules', () => {
  it('login and health are public', () => {
    expect(Reflect.getMetadata(IS_PUBLIC_KEY, AuthController.prototype.login)).toBe(true);
    expect(Reflect.getMetadata(IS_PUBLIC_KEY, HealthController.prototype.check)).toBe(true);
  });

  it('users_salesperson_forbidden: the user list is for the owner only', () => {
    expect(Reflect.getMetadata(ROLES_KEY, UsersController.prototype.list)).toEqual(['OWNER']);
  });

  it('lead routes are not public', () => {
    expect(Reflect.getMetadata(IS_PUBLIC_KEY, LeadsController.prototype.create)).toBeUndefined();
  });

  it('CurrentUser reads the user from the request', () => {
    class Holder {
      method(@CurrentUser() _user: AuthUser) {
        return _user;
      }
    }
    const meta = Reflect.getMetadata(ROUTE_ARGS_METADATA, Holder, 'method') as Record<
      string,
      { factory: (data: unknown, ctx: ExecutionContext) => AuthUser }
    >;
    const factory = Object.values(meta)[0].factory;
    const ctx = { switchToHttp: () => ({ getRequest: () => ({ user }) }) } as ExecutionContext;
    expect(factory(undefined, ctx)).toBe(user);
  });
});

describe('LeadHistoryService', () => {
  function setup() {
    const prisma = {
      leadHistory: {
        create: jest.fn().mockReturnValue('insert'),
        findMany: jest.fn().mockResolvedValue([]),
      },
    };
    return { prisma, service: new LeadHistoryService(prisma as unknown as PrismaService) };
  }

  it('history_row_per_change: entry builds one insert with old and new status and the user', () => {
    const { prisma, service } = setup();
    expect(service.entry('lead-1', 'karim', 'NEW', 'PROPOSAL_SENT')).toBe('insert');
    expect(prisma.leadHistory.create).toHaveBeenCalledWith({
      data: {
        leadId: 'lead-1',
        changedById: 'karim',
        oldStatus: 'NEW',
        newStatus: 'PROPOSAL_SENT',
      },
    });
  });

  it('forLead reads one lead history, oldest first', async () => {
    const { prisma, service } = setup();
    await service.forLead('lead-1');
    expect(prisma.leadHistory.findMany.mock.calls[0][0]).toMatchObject({
      where: { leadId: 'lead-1' },
      orderBy: { changedAt: 'asc' },
    });
  });
});

describe('PrismaService', () => {
  it('connects on start and disconnects on stop', async () => {
    const service = new PrismaService();
    const connect = jest.spyOn(service, '$connect').mockResolvedValue();
    const disconnect = jest.spyOn(service, '$disconnect').mockResolvedValue();
    await service.onModuleInit();
    await service.onModuleDestroy();
    expect(connect).toHaveBeenCalledTimes(1);
    expect(disconnect).toHaveBeenCalledTimes(1);
  });
});
