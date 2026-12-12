import { Injectable } from '@nestjs/common';
import { AppError, forbidden } from '../common/errors';
import { dhakaDate, toDateText } from '../domain/dates';
import { canDownloadLetter, Person } from '../domain/permissions';
import { RequestAccessService } from '../leave-requests/request-access.service';
import { DetailedRequest } from '../leave-requests/request-view';
import { fillTemplate, LetterValueError } from './letter-template';
import { PdfService } from './pdf.service';

export function letterValues(request: DetailedRequest) {
  return {
    employeeName: request.requester.name,
    leaveType: request.leaveType.name,
    startDate: toDateText(request.startDate),
    endDate: toDateText(request.endDate),
    workingDays: String(request.workingDays),
    approvalDate: request.decision ? dhakaDate(request.decision.decidedAt) : '',
  };
}

@Injectable()
export class LettersService {
  constructor(
    private readonly access: RequestAccessService,
    private readonly pdf: PdfService,
  ) {}

  /** Checks in order: record 404, requester only 403, approved 409. */
  async create(user: Person, id: string): Promise<Buffer> {
    const request = await this.access.findVisible(user, id);
    if (!canDownloadLetter(user, request)) throw forbidden();
    if (request.status !== 'APPROVED') throw new AppError(409, 'Only an approved request has a letter.');
    return this.pdf.print(this.fill(request));
  }

  private fill(request: DetailedRequest): string {
    try {
      return fillTemplate(letterValues(request));
    } catch (error) {
      if (error instanceof LetterValueError) throw new AppError(409, 'The letter cannot be produced.');
      throw error;
    }
  }
}
