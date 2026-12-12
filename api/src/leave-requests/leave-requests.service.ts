import { Injectable } from '@nestjs/common';
import type { LeaveType } from '@prisma/client';
import { BalancesService } from '../balances/balances.service';
import { AppError, forbidden, invalid, notPending } from '../common/errors';
import { countWorkingDays, fromDateText, toDateText, yearOf } from '../domain/dates';
import { Clock } from '../domain/clock';
import { FieldError, MESSAGES } from '../domain/messages';
import { canCancel, Person, roleMayCancel } from '../domain/permissions';
import { checkNewRequest, checkPeriod, overlaps } from '../domain/request-rules';
import { PrismaService } from '../prisma.service';
import { RequestAccessService } from './request-access.service';
import { PeriodInput, readNewRequest, readPeriod } from './request-input';
import { toView, WITH_DETAILS } from './request-view';

@Injectable()
export class LeaveRequestsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly balances: BalancesService,
    private readonly access: RequestAccessService,
    private readonly clock: Clock,
  ) {}

  /** Working days and the balance after them. Nothing is saved. */
  async preview(user: Person, body: unknown) {
    const errors: FieldError[] = [];
    const input = readPeriod(body, errors);
    const type = await this.findType(input, errors);
    if (input.startDate && input.endDate) errors.push(...checkPeriod(input));
    if (errors.length > 0 || !type) throw invalid(errors);

    const workingDays = countWorkingDays(input.startDate, input.endDate);
    const daysLeft = await this.balances.daysLeft(user.id, type, yearOf(input.startDate));
    return { working_days: workingDays, balance_left: daysLeft - workingDays };
  }

  async create(user: Person, body: unknown) {
    const errors: FieldError[] = [];
    const input = readNewRequest(body, errors);
    const type = await this.findType(input, errors);
    const hasDates = Boolean(input.startDate && input.endDate);
    const daysLeft =
      type && hasDates ? await this.balances.daysLeft(user.id, type, yearOf(input.startDate)) : Number.MAX_SAFE_INTEGER;
    if (hasDates) errors.push(...checkNewRequest(input, this.clock.today(), daysLeft));
    else if (input.startDate && input.startDate < this.clock.today()) {
      errors.push({ field: 'start_date', message: MESSAGES.startPast });
    }
    if (errors.length > 0 || !type) throw invalid(errors);

    const saved = await this.prisma.$transaction(async (tx) => {
      const year = yearOf(input.startDate);
      await this.balances.ensureYearRow(tx, { userId: user.id, leaveTypeId: type.id, year });
      const existing = await tx.leaveRequest.findMany({
        where: { requesterId: user.id, status: { in: ['PENDING', 'APPROVED'] } },
      });
      const periods = existing.map((r) => ({ status: r.status, startDate: toDateText(r.startDate), endDate: toDateText(r.endDate) }));
      if (overlaps(input, periods)) {
        throw new AppError(409, MESSAGES.overlap, [{ field: 'start_date', message: MESSAGES.overlap }]);
      }
      return tx.leaveRequest.create({
        data: {
          requesterId: user.id,
          leaveTypeId: type.id,
          startDate: fromDateText(input.startDate),
          endDate: fromDateText(input.endDate),
          workingDays: countWorkingDays(input.startDate, input.endDate),
          reason: input.reason,
        },
        include: WITH_DETAILS,
      });
    });
    return toView(saved, user);
  }

  async getOne(user: Person, id: string) {
    return toView(await this.access.findVisible(user, id), user);
  }

  async cancel(user: Person, id: string) {
    if (!roleMayCancel(user.role)) throw forbidden();
    const request = await this.access.findVisible(user, id);
    if (!canCancel(user, request)) throw forbidden();
    const { count } = await this.prisma.leaveRequest.updateMany({
      where: { id, status: 'PENDING' },
      data: { status: 'CANCELLED' },
    });
    if (count === 0) throw notPending();
    return this.getOne(user, id);
  }

  private async findType(input: PeriodInput, errors: FieldError[]): Promise<LeaveType | null> {
    if (!input.leaveTypeId) return null;
    const type = await this.prisma.leaveType.findUnique({ where: { id: input.leaveTypeId } });
    if (!type) errors.push({ field: 'leave_type', message: MESSAGES.leaveType });
    return type;
  }
}
