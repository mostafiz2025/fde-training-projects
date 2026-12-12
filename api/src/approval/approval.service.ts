import { Injectable } from '@nestjs/common';
import type { DecisionOutcome, Prisma } from '@prisma/client';
import { BalancesService } from '../balances/balances.service';
import { AppError, forbidden, invalid, notPending } from '../common/errors';
import { asFields, requireText } from '../common/input';
import { balanceAfter } from '../domain/balance-rules';
import { yearOf, toDateText } from '../domain/dates';
import { FieldError, MESSAGES } from '../domain/messages';
import { canDecide, Person, roleMayDecide } from '../domain/permissions';
import { PrismaService } from '../prisma.service';
import { RequestAccessService } from '../leave-requests/request-access.service';
import { DetailedRequest, toView } from '../leave-requests/request-view';

@Injectable()
export class ApprovalService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly balances: BalancesService,
    private readonly access: RequestAccessService,
  ) {}

  /** Checks in order: role 403, record 404, action 403, comment 422, status 409. */
  async decide(user: Person, id: string, outcome: DecisionOutcome, body: unknown) {
    if (!roleMayDecide(user.role)) throw forbidden();
    const request = await this.access.findVisible(user, id);
    if (!canDecide(user, request.requester)) throw forbidden();
    const errors: FieldError[] = [];
    const comment = requireText(asFields(body), 'comment', MESSAGES.comment, errors);
    if (errors.length > 0) throw invalid(errors);

    await this.prisma.$transaction(async (tx) => {
      const { count } = await tx.leaveRequest.updateMany({ where: { id, status: 'PENDING' }, data: { status: outcome } });
      if (count === 0) throw notPending();
      if (outcome === 'APPROVED') await this.reduceBalance(tx, request);
      await tx.decision.create({ data: { requestId: id, decidedById: user.id, outcome, comment } });
    });
    return toView(await this.access.findVisible(user, id), user);
  }

  private async reduceBalance(tx: Prisma.TransactionClient, request: DetailedRequest): Promise<void> {
    const { requesterId: userId, leaveTypeId, workingDays } = request;
    const year = yearOf(toDateText(request.startDate));
    const row = await this.balances.ensureYearRow(tx, { userId, leaveTypeId, year });
    const refused = new AppError(409, MESSAGES.notEnoughDays);
    if (balanceAfter(row.daysLeft, workingDays, 'APPROVED') === null) throw refused;
    // Conditional, so that another approval at the same moment cannot overdraw the balance.
    const { count } = await tx.leaveBalance.updateMany({
      where: { id: row.id, daysLeft: { gte: workingDays } },
      data: { daysLeft: { decrement: workingDays } },
    });
    if (count === 0) throw refused;
  }
}
