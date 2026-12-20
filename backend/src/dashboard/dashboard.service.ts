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
}
