import { Controller, Get } from '@nestjs/common';
import { AuthUser } from '../common/auth.types';
import { CurrentUser } from '../common/decorators';
import { DashboardService } from './dashboard.service';

@Controller('dashboard')
export class DashboardController {
  constructor(private readonly dashboard: DashboardService) {}

  @Get('stats')
  stats(@CurrentUser() user: AuthUser) {
    return this.dashboard.stats(user);
  }

  @Get('activity')
  activity(@CurrentUser() user: AuthUser) {
    return this.dashboard.activity(user);
  }
}
