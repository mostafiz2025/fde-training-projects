import { Injectable } from '@nestjs/common';
import { LeadStatus } from '@prisma/client';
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

  /** Every status change of one lead, oldest first. */
  forLead(leadId: string) {
    return this.prisma.leadHistory.findMany({
      where: { leadId },
      orderBy: { changedAt: 'asc' },
      include: { changedBy: { select: { id: true, name: true } } },
    });
  }
}
