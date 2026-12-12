import { Body, Controller, HttpCode, Param, Post } from '@nestjs/common';
import { CurrentUser, SessionUser } from '../auth/session.guard';
import { ApprovalService } from './approval.service';

@Controller('leave-requests/:id')
export class ApprovalController {
  constructor(private readonly approval: ApprovalService) {}

  @Post('approve')
  @HttpCode(200)
  approve(@CurrentUser() user: SessionUser, @Param('id') id: string, @Body() body: unknown) {
    return this.approval.decide(user, id, 'APPROVED', body);
  }

  @Post('reject')
  @HttpCode(200)
  reject(@CurrentUser() user: SessionUser, @Param('id') id: string, @Body() body: unknown) {
    return this.approval.decide(user, id, 'REJECTED', body);
  }
}
