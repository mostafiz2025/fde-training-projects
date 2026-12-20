import { Injectable } from '@nestjs/common';
import { LeadStatus, Prisma, Role } from '@prisma/client';
import Decimal from 'decimal.js';
import { AuthUser } from '../common/auth.types';
import { PrismaService } from '../prisma/prisma.service';

const STAGES: LeadStatus[] = ['NEW', 'PROPOSAL_SENT', 'WON', 'LOST'];

@Injectable()
export class DashboardService {
  constructor(private readonly prisma: PrismaService) {}

  /** Lead count and exact total amount (BDT) for each stage, from the database. */
  async stats(user: AuthUser) {
    const where: Prisma.LeadWhereInput =
      user.role === Role.SALESPERSON ? { assignedToId: user.id } : {};

    const groups = await this.prisma.lead.groupBy({
      by: ['status'],
      where,
      _count: { _all: true },
      _sum: { expectedAmount: true },
    });

    return STAGES.map((status) => {
      const group = groups.find((g) => g.status === status);
      return {
        status,
        count: group?._count._all ?? 0,
        totalExpectedAmount: new Decimal(group?._sum.expectedAmount?.toString() ?? 0).toFixed(2),
      };
    });
  }

  /** The latest status moves and field edits, newest first, limited to the leads this user may see. */
  async activity(user: AuthUser, limit = 10) {
    const lead: Prisma.LeadWhereInput =
      user.role === Role.SALESPERSON ? { assignedToId: user.id } : {};
    const include = {
      lead: { select: { id: true, customerName: true } },
      changedBy: { select: { id: true, name: true } },
    };
    const [moves, edits] = await Promise.all([
      this.prisma.leadHistory.findMany({
        where: { lead },
        orderBy: { changedAt: 'desc' },
        take: limit,
        include,
      }),
      this.prisma.leadChange.findMany({
        where: { lead },
        orderBy: { changedAt: 'desc' },
        take: limit,
        include,
      }),
    ]);

    return [
      ...moves.map((row) => ({
        id: row.id,
        kind: 'STATUS' as const,
        leadId: row.lead.id,
        customerName: row.lead.customerName,
        field: 'status',
        oldValue: row.oldStatus as string | null,
        newValue: row.newStatus as string | null,
        changedAt: row.changedAt,
        changedBy: row.changedBy,
      })),
      ...edits.map((row) => ({
        id: row.id,
        kind: 'EDIT' as const,
        leadId: row.lead.id,
        customerName: row.lead.customerName,
        field: row.field,
        oldValue: row.oldValue,
        newValue: row.newValue,
        changedAt: row.changedAt,
        changedBy: row.changedBy,
      })),
    ]
      .sort((a, b) => b.changedAt.getTime() - a.changedAt.getTime())
      .slice(0, limit);
  }
}
