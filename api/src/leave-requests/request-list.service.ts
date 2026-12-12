import { Injectable } from '@nestjs/common';
import type { Prisma } from '@prisma/client';
import { invalid } from '../common/errors';
import { asFields, oneOf, pageOf, readPage, readSearch, skipTake } from '../common/input';
import { nameFilter, Scope, SCOPE_ROLES, scopeFilter } from '../common/scope';
import { FieldError } from '../domain/messages';
import { Person } from '../domain/permissions';
import { PrismaService } from '../prisma.service';
import { toView, WITH_DETAILS } from './request-view';

const STATUSES = ['', 'PENDING', 'APPROVED', 'REJECTED', 'CANCELLED'] as const;

const SORTS = {
  '-created_at': { createdAt: 'desc' },
  created_at: { createdAt: 'asc' },
  start_date: { startDate: 'asc' },
  '-start_date': { startDate: 'desc' },
} satisfies Record<string, Prisma.LeaveRequestOrderByWithRelationInput>;

@Injectable()
export class RequestListService {
  constructor(private readonly prisma: PrismaService) {}

  async list(user: Person, rawQuery: unknown) {
    const query = asFields(rawQuery);
    const errors: FieldError[] = [];
    const scope = oneOf(query, 'scope', Object.keys(SCOPE_ROLES) as Scope[], 'mine', errors);
    const status = oneOf(query, 'status', STATUSES, '', errors);
    const sort = oneOf(query, 'sort', Object.keys(SORTS) as (keyof typeof SORTS)[], '-created_at', errors);
    const page = readPage(query, errors);
    const search = readSearch(query, errors);
    if (errors.length > 0) throw invalid(errors);

    const deciding = scope === 'to-decide';
    const filters: Prisma.LeaveRequestWhereInput[] = [
      { requester: { AND: [scopeFilter(user, scope), scope === 'mine' ? {} : nameFilter(search)] } },
      // A cancelled request is not one to decide.
      deciding ? { status: { not: 'CANCELLED' } } : {},
      status ? { status } : {},
    ];
    const where = { AND: filters };
    const [total, rows] = await Promise.all([
      this.prisma.leaveRequest.count({ where }),
      this.prisma.leaveRequest.findMany({
        where,
        // PENDING is the first value of the status type, so it sorts first.
        orderBy: [...(deciding ? [{ status: 'asc' as const }] : []), SORTS[sort], { id: 'asc' }],
        include: WITH_DETAILS,
        ...skipTake(page),
      }),
    ]);
    return pageOf(rows.map((row) => toView(row, user)), total, page);
  }
}
