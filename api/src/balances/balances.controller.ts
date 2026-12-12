import { Controller, Get, Query } from '@nestjs/common';
import { CurrentUser, SessionUser } from '../auth/session.guard';
import { BalancesService } from './balances.service';

@Controller('balances')
export class BalancesController {
  constructor(private readonly balances: BalancesService) {}

  @Get()
  list(@CurrentUser() user: SessionUser, @Query() query: unknown) {
    return this.balances.list(user, query);
  }
}
