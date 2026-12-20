import { Module } from '@nestjs/common';
import { LeadHistoryModule } from '../lead-history/lead-history.module';
import { LeadsController } from './leads.controller';
import { LeadsService } from './leads.service';

@Module({
  imports: [LeadHistoryModule],
  controllers: [LeadsController],
  providers: [LeadsService],
})
export class LeadsModule {}
