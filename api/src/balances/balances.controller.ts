import { Controller, Get, Query } from '@nestjs/common';
import { CurrentUser, SessionUser } from '../auth/session.guard';
import { BalancesService } from './balances.service';
import { Describe } from '../openapi/describe';

@Controller('balances')
export class BalancesController {
  constructor(private readonly balances: BalancesService) {}

  @Get()
  @Describe({ summary: 'Balances the user may see', success: 200, errors: [401, 403, 422], query: ['scope', 'year', 'search', 'sort', 'page', 'page_size'] })
  list(@CurrentUser() user: SessionUser, @Query() query: unknown) {
    return this.balances.list(user, query);
  }
}
