import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { Lead, Prisma, Role } from '@prisma/client';
import { AuthUser } from '../common/auth.types';
import { normalizePhone, phoneSearchPart } from '../common/phone';
import { LeadHistoryService } from '../lead-history/lead-history.service';
import { PrismaService } from '../prisma/prisma.service';
import { Paged } from '../common/paged';
import { CreateLeadDto } from './dto/create-lead.dto';
import { DEFAULT_PAGE_SIZE, ListLeadsQuery } from './dto/list-leads.query';
import { diffLead, LeadEdits } from '../lead-history/lead-changes';
import { UpdateLeadDto } from './dto/update-lead.dto';
import { UpdateStatusDto } from './dto/update-status.dto';
import { canMove, isClosed, isWaiting } from './lead-rules';

/** A lead as the API returns it: money as a string, plus the Waiting flag. */
export function toLeadView(lead: Lead, now: Date = new Date()) {
  return {
    ...lead,
    expectedAmount: lead.expectedAmount.toString(),
    isWaiting: isWaiting(lead, now),
  };
}

@Injectable()
export class LeadsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly history: LeadHistoryService,
  ) {}

  async create(user: AuthUser, dto: CreateLeadDto) {
    const phone = normalizePhone(dto.phone);
    if (!phone) {
      throw new UnprocessableEntityException('phone is not a valid Bangladeshi mobile number');
    }

    let assignedToId = user.id;
    if (user.role === Role.OWNER) {
      if (!dto.assignedToId) {
        throw new UnprocessableEntityException('assignedToId is required: choose a salesperson');
      }
      const assignee = await this.prisma.user.findUnique({ where: { id: dto.assignedToId } });
      if (!assignee || assignee.role !== Role.SALESPERSON) {
        throw new UnprocessableEntityException('assignedToId must be a salesperson');
      }
      assignedToId = assignee.id;
    }

    const existing = await this.prisma.lead.findUnique({ where: { phone } });
    if (existing) {
      throw new ConflictException('A lead with this phone number already exists');
    }

    try {
      const lead = await this.prisma.lead.create({
        data: {
          customerName: dto.customerName.trim(),
          phone,
          source: dto.source,
          note: dto.note ?? null,
          expectedAmount: dto.expectedAmount,
          assignedToId,
        },
      });
      return toLeadView(lead);
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        throw new ConflictException('A lead with this phone number already exists');
      }
      throw error;
    }
  }

  /** One page of leads, newest first. A salesperson only gets their own leads. */
  async list(user: AuthUser, query: ListLeadsQuery = {}) {
    const where: Prisma.LeadWhereInput = {};
    if (user.role === Role.SALESPERSON) where.assignedToId = user.id;
    if (query.status) where.status = query.status;
    if (query.source) where.source = query.source;

    const text = query.search?.trim();
    if (text) {
      const phonePart = phoneSearchPart(text);
      where.OR = [{ customerName: { contains: text, mode: 'insensitive' } }];
      if (phonePart) where.OR.push({ phone: { contains: phonePart } });
    }

    const page = query.page ?? 1;
    const pageSize = query.pageSize ?? DEFAULT_PAGE_SIZE;
    const [total, leads] = await Promise.all([
      this.prisma.lead.count({ where }),
      this.prisma.lead.findMany({
        where,
        orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
    ]);
    const now = new Date();
    return Paged.of(
      leads.map((lead) => toLeadView(lead, now)),
      total,
      page,
      pageSize,
    );
  }

  async findOne(user: AuthUser, id: string) {
    return toLeadView(await this.findVisible(user, id));
  }

  async changeStatus(user: AuthUser, id: string, dto: UpdateStatusDto) {
    const lead = await this.findVisible(user, id);

    if (isClosed(lead.status)) {
      throw new ConflictException('This lead is closed and cannot be changed');
    }
    if (!canMove(lead.status, dto.status)) {
      throw new ConflictException(`A lead cannot move from ${lead.status} to ${dto.status}`);
    }
    const reason = dto.lostReason?.trim();
    if (dto.status === 'LOST' && !reason) {
      throw new UnprocessableEntityException('lostReason is required when a lead is Lost');
    }

    const [updated] = await this.prisma.$transaction([
      this.prisma.lead.update({
        where: { id },
        data: {
          status: dto.status,
          lostReason: dto.status === 'LOST' ? reason : null,
          statusChangedAt: new Date(),
        },
      }),
      this.history.entry(id, user.id, lead.status, dto.status),
    ]);
    return toLeadView(updated);
  }

  /** Edit the details of an open lead. Status has its own endpoint. */
  async update(user: AuthUser, id: string, dto: UpdateLeadDto) {
    const lead = await this.findVisible(user, id);

    if (isClosed(lead.status)) {
      throw new ConflictException('This lead is closed and cannot be edited');
    }
    if (dto.assignedToId !== undefined && user.role !== Role.OWNER) {
      throw new ForbiddenException('Only the owner can change the assigned salesperson');
    }

    const edits: LeadEdits = {};
    if (dto.customerName !== undefined) edits.customerName = dto.customerName.trim();
    if (dto.source !== undefined) edits.source = dto.source;
    if (dto.note !== undefined) edits.note = dto.note;
    if (dto.expectedAmount !== undefined) edits.expectedAmount = dto.expectedAmount;

    if (dto.phone !== undefined) {
      const phone = normalizePhone(dto.phone);
      if (!phone) {
        throw new UnprocessableEntityException('phone is not a valid Bangladeshi mobile number');
      }
      const other = await this.prisma.lead.findUnique({ where: { phone } });
      if (other && other.id !== id) {
        throw new ConflictException('A lead with this phone number already exists');
      }
      edits.phone = phone;
    }

    if (dto.assignedToId !== undefined) {
      const assignee = await this.prisma.user.findUnique({ where: { id: dto.assignedToId } });
      if (!assignee || assignee.role !== Role.SALESPERSON) {
        throw new UnprocessableEntityException('assignedToId must be a salesperson');
      }
      edits.assignedToId = assignee.id;
    }

    const changes = diffLead(lead, edits);
    if (changes.length === 0) return toLeadView(lead);

    try {
      const [updated] = await this.prisma.$transaction([
        this.prisma.lead.update({ where: { id }, data: edits }),
        this.history.editEntries(id, user.id, changes),
      ]);
      return toLeadView(updated);
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        throw new ConflictException('A lead with this phone number already exists');
      }
      throw error;
    }
  }

  async editsOf(user: AuthUser, id: string) {
    await this.findVisible(user, id);
    return this.history.editsOf(id);
  }

  async historyOf(user: AuthUser, id: string) {
    await this.findVisible(user, id);
    return this.history.forLead(id);
  }

  /** The lead, or 404 when it does not exist or belongs to another salesperson. */
  private async findVisible(user: AuthUser, id: string): Promise<Lead> {
    const lead = await this.prisma.lead.findUnique({ where: { id } });
    if (!lead || (user.role === Role.SALESPERSON && lead.assignedToId !== user.id)) {
      throw new NotFoundException('Lead not found');
    }
    return lead;
  }
}
