import { Body, Controller, Get, HttpCode, Param, Post, Query } from '@nestjs/common';
import { CurrentUser, SessionUser } from '../auth/session.guard';
import { LeaveRequestsService } from './leave-requests.service';
import { RequestListService } from './request-list.service';
import { Describe } from '../openapi/describe';

@Controller('leave-requests')
export class LeaveRequestsController {
  constructor(
    private readonly requests: LeaveRequestsService,
    private readonly lists: RequestListService,
  ) {}

  @Post('preview')
  @HttpCode(200)
  @Describe({ summary: 'Working days and balance left', success: 200, errors: [401, 403, 422], body: ['leave_type', 'start_date', 'end_date'] })
  preview(@CurrentUser() user: SessionUser, @Body() body: unknown) {
    return this.requests.preview(user, body);
  }

  @Post()
  @Describe({ summary: 'Send a request', success: 201, errors: [401, 403, 409, 422], body: ['leave_type', 'start_date', 'end_date', 'reason'] })
  create(@CurrentUser() user: SessionUser, @Body() body: unknown) {
    return this.requests.create(user, body);
  }

  @Get()
  @Describe({ summary: 'Requests the user may see', success: 200, errors: [401, 403, 422], query: ['scope', 'status', 'search', 'sort', 'page', 'page_size'] })
  list(@CurrentUser() user: SessionUser, @Query() query: unknown) {
    return this.lists.list(user, query);
  }

  @Get(':id')
  @Describe({ summary: 'One request', success: 200, errors: [401, 404], id: true })
  getOne(@CurrentUser() user: SessionUser, @Param('id') id: string) {
    return this.requests.getOne(user, id);
  }

  @Post(':id/cancel')
  @HttpCode(200)
  @Describe({ summary: 'Cancel own pending request', success: 200, errors: [401, 403, 404, 409], id: true })
  cancel(@CurrentUser() user: SessionUser, @Param('id') id: string) {
    return this.requests.cancel(user, id);
  }
}
