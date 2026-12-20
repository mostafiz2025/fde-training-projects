import { Injectable } from '@nestjs/common';
import { LeadStatus } from '@prisma/client';
import { FieldChange } from './lead-changes';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class LeadHistoryService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * The insert of one history row, not yet run. The caller runs it in the same
   * transaction as the status update, so a change never exists without its row.
   */
  entry(leadId: string, changedById: string, oldStatus: LeadStatus, newStatus: LeadStatus) {
    return this.prisma.leadHistory.create({
      data: { leadId, changedById, oldStatus, newStatus },
    });
  }

  /** The inserts of the edit rows, not yet run: one row per changed field, in the same transaction as the edit. */
  editEntries(leadId: string, changedById: string, changes: FieldChange[]) {
    return this.prisma.leadChange.createMany({
      data: changes.map((change) => ({ leadId, changedById, ...change })),
    });
  }

  /** Every edited field of one lead, oldest first. */
  editsOf(leadId: string) {
    return this.prisma.leadChange.findMany({
      where: { leadId },
      orderBy: { changedAt: 'asc' },
      include: { changedBy: { select: { id: true, name: true } } },
    });
  }

  /** Every status change of one lead, oldest first. */
  forLead(leadId: string) {
    return this.prisma.leadHistory.findMany({
      where: { leadId },
      orderBy: { changedAt: 'asc' },
      include: { changedBy: { select: { id: true, name: true } } },
    });
  }
}
