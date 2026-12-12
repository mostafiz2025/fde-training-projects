import { Module } from '@nestjs/common';
import { APP_FILTER, APP_GUARD } from '@nestjs/core';
import { JwtModule } from '@nestjs/jwt';
import { ApprovalController } from './approval/approval.controller';
import { ApprovalService } from './approval/approval.service';
import { AuthController } from './auth/auth.controller';
import { AuthService } from './auth/auth.service';
import { SessionGuard } from './auth/session.guard';
import { BalancesController } from './balances/balances.controller';
import { BalancesService } from './balances/balances.service';
import { ErrorFilter } from './common/error.filter';
import { CONFIG, loadConfig } from './config';
import { Clock } from './domain/clock';
import { LeaveRequestsController } from './leave-requests/leave-requests.controller';
import { LeaveRequestsService } from './leave-requests/leave-requests.service';
import { RequestAccessService } from './leave-requests/request-access.service';
import { RequestListService } from './leave-requests/request-list.service';
import { LeaveTypesController } from './leave-types/leave-types.controller';
import { LettersController } from './letters/letters.controller';
import { LettersService } from './letters/letters.service';
import { PdfService } from './letters/pdf.service';
import { PrismaService } from './prisma.service';
import { ProfileController } from './profile/profile.controller';
import { ProfileService } from './profile/profile.service';

@Module({
  imports: [
    JwtModule.registerAsync({
      useFactory: () => {
        const { jwtSecret, sessionHours } = loadConfig(process.env);
        return { secret: jwtSecret, signOptions: { expiresIn: sessionHours * 3600 } };
      },
    }),
  ],
  controllers: [AuthController, LeaveTypesController, BalancesController, LeaveRequestsController, ApprovalController, LettersController, ProfileController],
  providers: [
    { provide: CONFIG, useFactory: () => loadConfig(process.env) },
    { provide: APP_GUARD, useClass: SessionGuard },
    { provide: APP_FILTER, useClass: ErrorFilter },
    Clock,
    PrismaService,
    AuthService,
    BalancesService,
    RequestAccessService,
    LeaveRequestsService,
    RequestListService,
    ApprovalService,
    LettersService,
    PdfService,
    ProfileService,
  ],
})
export class AppModule {}
