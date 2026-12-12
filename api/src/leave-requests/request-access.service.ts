import { Injectable } from '@nestjs/common';
import { notFound } from '../common/errors';
import { isUuid } from '../common/input';
import { canView, Person } from '../domain/permissions';
import { PrismaService } from '../prisma.service';
import { DetailedRequest, WITH_DETAILS } from './request-view';

/** Reads one request for a user. A record they may not see looks like one that does not exist. */
@Injectable()
export class RequestAccessService {
  constructor(private readonly prisma: PrismaService) {}

  async findVisible(user: Person, id: string): Promise<DetailedRequest> {
    const request = isUuid(id)
      ? await this.prisma.leaveRequest.findUnique({ where: { id }, include: WITH_DETAILS })
      : null;
    if (!request || !canView(user, request.requester)) throw notFound();
    return request;
  }
}
