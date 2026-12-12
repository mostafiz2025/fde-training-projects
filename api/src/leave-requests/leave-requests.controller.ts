import { Body, Controller, Get, HttpCode, Param, Post, Query } from '@nestjs/common';
import { CurrentUser, SessionUser } from '../auth/session.guard';
import { LeaveRequestsService } from './leave-requests.service';
import { RequestListService } from './request-list.service';

@Controller('leave-requests')
export class LeaveRequestsController {
  constructor(
    private readonly requests: LeaveRequestsService,
    private readonly lists: RequestListService,
  ) {}

  @Post('preview')
  @HttpCode(200)
  preview(@CurrentUser() user: SessionUser, @Body() body: unknown) {
    return this.requests.preview(user, body);
  }

  @Post()
  create(@CurrentUser() user: SessionUser, @Body() body: unknown) {
    return this.requests.create(user, body);
  }

  @Get()
  list(@CurrentUser() user: SessionUser, @Query() query: unknown) {
    return this.lists.list(user, query);
  }

  @Get(':id')
  getOne(@CurrentUser() user: SessionUser, @Param('id') id: string) {
    return this.requests.getOne(user, id);
  }

  @Post(':id/cancel')
  @HttpCode(200)
  cancel(@CurrentUser() user: SessionUser, @Param('id') id: string) {
    return this.requests.cancel(user, id);
  }
}
