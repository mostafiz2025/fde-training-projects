import type { Prisma } from '@prisma/client';
import { toDateText } from '../domain/dates';
import { canCancel, canDecide, canDownloadLetter, isPending, Person } from '../domain/permissions';

export const WITH_DETAILS = {
  requester: true,
  leaveType: true,
  decision: { include: { decidedBy: true } },
} satisfies Prisma.LeaveRequestInclude;

export type DetailedRequest = Prisma.LeaveRequestGetPayload<{ include: typeof WITH_DETAILS }>;

/** The answer shape of a request, with what the signed-in user may do with it. */
export function toView(request: DetailedRequest, user: Person) {
  const { requester, leaveType, decision, status } = request;
  return {
    id: request.id,
    requester: { id: requester.id, name: requester.name },
    leave_type: { id: leaveType.id, name: leaveType.name },
    start_date: toDateText(request.startDate),
    end_date: toDateText(request.endDate),
    working_days: request.workingDays,
    reason: request.reason,
    status,
    created_at: request.createdAt.toISOString(),
    decision: decision && {
      outcome: decision.outcome,
      comment: decision.comment,
      decided_by: decision.decidedBy.name,
      decided_at: decision.decidedAt.toISOString(),
    },
    can_decide: isPending(status) && canDecide(user, requester),
    can_cancel: isPending(status) && canCancel(user, request),
    can_download_letter: status === 'APPROVED' && canDownloadLetter(user, request),
  };
}
