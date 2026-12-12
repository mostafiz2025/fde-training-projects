import { Injectable } from '@nestjs/common';
import type { LeaveType, Prisma } from '@prisma/client';
import { invalid } from '../common/errors';
import { asFields, oneOf, pageOf, readPage, readSearch, skipTake, wholeNumber } from '../common/input';
import { nameFilter, Scope, SCOPE_ROLES, scopeFilter } from '../common/scope';
import { Clock } from '../domain/clock';
import { yearOf } from '../domain/dates';
import { FieldError } from '../domain/messages';
import { Person } from '../domain/permissions';
import { PrismaService } from '../prisma.service';

const BALANCE_SCOPES = ['mine', 'team', 'all'] as const satisfies Scope[];

export interface BalanceKey {
  userId: string;
  leaveTypeId: string;
  year: number;
}

@Injectable()
export class BalancesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly clock: Clock,
  ) {}

  /** One row for each person. A year nobody has used yet shows the allowance and saves nothing. */
  async list(user: Person, rawQuery: unknown) {
    const query = asFields(rawQuery);
    const errors: FieldError[] = [];
    const scope = oneOf(query, 'scope', Object.keys(SCOPE_ROLES) as Scope[], 'mine', errors);
    if (scope === 'to-decide') errors.push({ field: 'scope', message: `Use one of: ${BALANCE_SCOPES.join(', ')}.` });
    const sort = oneOf(query, 'sort', ['name', '-name'], 'name', errors);
    const year = wholeNumber(query, 'year', { min: 2000, max: 2100, fallback: yearOf(this.clock.today()) }, errors);
    const page = readPage(query, errors);
    const search = readSearch(query, errors);
    if (errors.length > 0) throw invalid(errors);

    const where: Prisma.UserWhereInput = { AND: [scopeFilter(user, scope), scope === 'mine' ? {} : nameFilter(search)] };
    const [total, people, types] = await Promise.all([
      this.prisma.user.count({ where }),
      this.prisma.user.findMany({
        where,
        orderBy: [{ name: sort === 'name' ? 'asc' : 'desc' }, { id: 'asc' }],
        include: { balances: { where: { year } } },
        ...skipTake(page),
      }),
      this.prisma.leaveType.findMany({ orderBy: { name: 'asc' } }),
    ]);
    const items = people.map((person) => ({
      user: { id: person.id, name: person.name },
      year,
      balances: types.map((type) => ({
        leave_type: { id: type.id, name: type.name },
        days_left: person.balances.find((row) => row.leaveTypeId === type.id)?.daysLeft ?? type.yearlyAllowance,
      })),
    }));
    return pageOf(items, total, page);
  }

  /** Days left without creating anything, for a preview. */
  async daysLeft(userId: string, type: LeaveType, year: number): Promise<number> {
    const row = await this.prisma.leaveBalance.findUnique({
      where: { userId_leaveTypeId_year: { userId, leaveTypeId: type.id, year } },
    });
    return row?.daysLeft ?? type.yearlyAllowance;
  }

  /** The yearly row, created with the allowance if missing. An existing row is never reset. */
  async ensureYearRow(tx: Prisma.TransactionClient, key: BalanceKey) {
    const type = await tx.leaveType.findUniqueOrThrow({ where: { id: key.leaveTypeId } });
    await tx.leaveBalance.createMany({ data: [{ ...key, daysLeft: type.yearlyAllowance }], skipDuplicates: true });
    return tx.leaveBalance.findUniqueOrThrow({ where: { userId_leaveTypeId_year: key } });
  }
}
