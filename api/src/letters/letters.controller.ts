import { Controller, Get, Param, StreamableFile } from '@nestjs/common';
import { CurrentUser, SessionUser } from '../auth/session.guard';
import { LettersService } from './letters.service';
import { Describe } from '../openapi/describe';

@Controller('leave-requests/:id/letter')
export class LettersController {
  constructor(private readonly letters: LettersService) {}

  @Get()
  @Describe({ summary: 'Approval letter as a PDF', success: 200, errors: [401, 403, 404, 409], id: true })
  async download(@CurrentUser() user: SessionUser, @Param('id') id: string) {
    const pdf = await this.letters.create(user, id);
    return new StreamableFile(pdf, { type: 'application/pdf', disposition: 'attachment; filename="leave-letter.pdf"' });
  }
}
