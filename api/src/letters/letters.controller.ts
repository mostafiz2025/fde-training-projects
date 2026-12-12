import { Controller, Get, Param, StreamableFile } from '@nestjs/common';
import { CurrentUser, SessionUser } from '../auth/session.guard';
import { LettersService } from './letters.service';

@Controller('leave-requests/:id/letter')
export class LettersController {
  constructor(private readonly letters: LettersService) {}

  @Get()
  async download(@CurrentUser() user: SessionUser, @Param('id') id: string) {
    const pdf = await this.letters.create(user, id);
    return new StreamableFile(pdf, { type: 'application/pdf', disposition: 'attachment; filename="leave-letter.pdf"' });
  }
}
