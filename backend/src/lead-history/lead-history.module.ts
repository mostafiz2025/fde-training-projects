import { Module } from '@nestjs/common';
import { LeadHistoryService } from './lead-history.service';

@Module({
  providers: [LeadHistoryService],
  exports: [LeadHistoryService],
})
export class LeadHistoryModule {}
