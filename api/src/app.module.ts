import { Module } from '@nestjs/common';
import { APP_FILTER, APP_GUARD } from '@nestjs/core';
import { JwtModule } from '@nestjs/jwt';
import { AuthController } from './auth/auth.controller';
import { AuthService } from './auth/auth.service';
import { SessionGuard } from './auth/session.guard';
import { BalancesController } from './balances/balances.controller';
import { BalancesService } from './balances/balances.service';
import { ErrorFilter } from './common/error.filter';
import { CONFIG, loadConfig } from './config';
import { Clock } from './domain/clock';
import { LeaveTypesController } from './leave-types/leave-types.controller';
import { PrismaService } from './prisma.service';

@Module({
  imports: [
    JwtModule.registerAsync({
      useFactory: () => {
        const { jwtSecret, sessionHours } = loadConfig(process.env);
        return { secret: jwtSecret, signOptions: { expiresIn: sessionHours * 3600 } };
      },
    }),
  ],
  controllers: [AuthController, LeaveTypesController, BalancesController],
  providers: [
    { provide: CONFIG, useFactory: () => loadConfig(process.env) },
    { provide: APP_GUARD, useClass: SessionGuard },
    { provide: APP_FILTER, useClass: ErrorFilter },
    Clock,
    PrismaService,
    AuthService,
    BalancesService,
  ],
})
export class AppModule {}
