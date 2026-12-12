import { Body, Controller, HttpCode, Param, Post } from '@nestjs/common';
import { CurrentUser, SessionUser } from '../auth/session.guard';
import { ApprovalService } from './approval.service';
import { Describe } from '../openapi/describe';

@Controller('leave-requests/:id')
export class ApprovalController {
  constructor(private readonly approval: ApprovalService) {}

  @Post('approve')
  @HttpCode(200)
  @Describe({ summary: 'Approve with a comment', success: 200, errors: [401, 403, 404, 409, 422], body: ['comment'], id: true })
  approve(@CurrentUser() user: SessionUser, @Param('id') id: string, @Body() body: unknown) {
    return this.approval.decide(user, id, 'APPROVED', body);
  }

  @Post('reject')
  @HttpCode(200)
  @Describe({ summary: 'Reject with a comment', success: 200, errors: [401, 403, 404, 409, 422], body: ['comment'], id: true })
  reject(@CurrentUser() user: SessionUser, @Param('id') id: string, @Body() body: unknown) {
    return this.approval.decide(user, id, 'REJECTED', body);
  }
}
