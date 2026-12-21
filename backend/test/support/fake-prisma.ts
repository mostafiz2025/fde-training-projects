import { randomUUID } from 'node:crypto';
import { LeadSource, LeadStatus, Prisma, Role } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

/**
 * A small in-memory stand-in for PrismaService, so the API tests run the real
 * controllers, guards, pipes and services without a database.
 * It supports only the query shapes the app uses.
 */

export const DEMO_PASSWORD = 'Password@123';

interface UserRow {
  id: string;
  name: string;
  email: string;
  password: string;
  role: Role;
}

interface LeadRow {
  id: string;
  customerName: string;
  phone: string;
  source: LeadSource;
  note: string | null;
  expectedAmount: Prisma.Decimal;
  status: LeadStatus;
  lostReason: string | null;
  assignedToId: string;
  statusChangedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

interface HistoryRow {
  id: string;
  leadId: string;
  changedById: string;
  oldStatus: LeadStatus;
  newStatus: LeadStatus;
  changedAt: Date;
}

interface ChangeRow {
  id: string;
  leadId: string;
  changedById: string;
  field: string;
  oldValue: string | null;
  newValue: string | null;
  changedAt: Date;
}

type Where = Record<string, unknown>;

function matches(lead: LeadRow, where: Where = {}): boolean {
  for (const [key, value] of Object.entries(where)) {
    if (key === 'OR') {
      const options = value as Where[];
      const hit = options.some((option) => {
        const [field, rule] = Object.entries(option)[0] as [keyof LeadRow, { contains: string }];
        return String(lead[field]).toLowerCase().includes(rule.contains.toLowerCase());
      });
      if (!hit) return false;
    } else if ((lead as unknown as Where)[key] !== value) {
      return false;
    }
  }
  return true;
}

export class FakePrisma {
  users: UserRow[] = [];
  leads: LeadRow[] = [];
  history: HistoryRow[] = [];
  changes: ChangeRow[] = [];
  databaseDown = false;
  private clock = Date.now() - 3_600_000;

  /** Back to the demo people only: one owner and two salespeople. */
  reset(): void {
    const password = bcrypt.hashSync(DEMO_PASSWORD, 4);
    this.users = [
      {
        id: randomUUID(),
        name: 'Shop Owner',
        email: 'owner@acmeblooms.test',
        password,
        role: Role.OWNER,
      },
      {
        id: randomUUID(),
        name: 'Karim',
        email: 'karim@acmeblooms.test',
        password,
        role: Role.SALESPERSON,
      },
      {
        id: randomUUID(),
        name: 'Sumi',
        email: 'sumi@acmeblooms.test',
        password,
        role: Role.SALESPERSON,
      },
    ];
    this.leads = [];
    this.history = [];
    this.changes = [];
    this.databaseDown = false;
  }

  userByName(name: string): UserRow {
    const found = this.users.find((user) => user.name === name);
    if (!found) throw new Error(`no demo user ${name}`);
    return found;
  }

  /** Put a lead straight into the store, for example one that is old enough to be Waiting. */
  addLead(input: Partial<LeadRow> & { phone: string; assignedToId: string }): LeadRow {
    const at = new Date(this.tick());
    const lead: LeadRow = {
      id: randomUUID(),
      customerName: 'Seed Customer',
      source: LeadSource.PHONE,
      note: null,
      expectedAmount: new Prisma.Decimal('1000'),
      status: LeadStatus.NEW,
      lostReason: null,
      statusChangedAt: at,
      createdAt: at,
      updatedAt: at,
      ...input,
    };
    this.leads.push(lead);
    return lead;
  }

  /** Every call moves the clock one second on, so "newest first" has a clear answer. */
  private tick(): number {
    this.clock += 1000;
    return this.clock;
  }

  private person(id: string) {
    const user = this.users.find((u) => u.id === id);
    return user ? { id: user.id, name: user.name } : null;
  }

  $connect = async (): Promise<void> => undefined;
  $disconnect = async (): Promise<void> => undefined;
  $queryRaw = async (): Promise<number> => {
    if (this.databaseDown) throw new Error('connection refused');
    return 1;
  };
  /** The operations already ran when they were built; a transaction just waits for all of them. */
  $transaction = async (operations: Promise<unknown>[]): Promise<unknown[]> =>
    Promise.all(operations);

  user = {
    findUnique: async ({ where }: { where: { id?: string; email?: string } }) =>
      this.users.find((u) => (where.id ? u.id === where.id : u.email === where.email)) ?? null,
    findMany: async () =>
      [...this.users]
        .sort((a, b) => a.name.localeCompare(b.name))
        .map(({ id, name, email, role }) => ({ id, name, email, role })),
  };

  lead = {
    findUnique: async ({ where }: { where: { id?: string; phone?: string } }) =>
      this.copyOf(this.leads.find((l) => (where.id ? l.id === where.id : l.phone === where.phone))),

    count: async ({ where }: { where?: Where }) =>
      this.leads.filter((l) => matches(l, where)).length,

    findMany: async ({ where, skip = 0, take }: { where?: Where; skip?: number; take?: number }) =>
      this.leads
        .filter((l) => matches(l, where))
        .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime() || b.id.localeCompare(a.id))
        .slice(skip, take === undefined ? undefined : skip + take),

    create: async ({ data }: { data: Record<string, unknown> }) => {
      const at = new Date(this.tick());
      const lead = {
        id: randomUUID(),
        note: null,
        lostReason: null,
        status: LeadStatus.NEW,
        statusChangedAt: at,
        createdAt: at,
        updatedAt: at,
        ...data,
        expectedAmount: new Prisma.Decimal(data.expectedAmount as string),
      } as LeadRow;
      this.leads.push(lead);
      return lead;
    },

    update: async ({ where, data }: { where: { id: string }; data: Record<string, unknown> }) => {
      const lead = this.leads.find((l) => l.id === where.id);
      if (!lead) throw new Error('lead to update not found');
      Object.assign(lead, data, { updatedAt: new Date(this.tick()) });
      if (typeof data.expectedAmount === 'string') {
        lead.expectedAmount = new Prisma.Decimal(data.expectedAmount);
      }
      return { ...lead };
    },

    groupBy: async ({ where }: { where?: Where }) => {
      const groups = new Map<LeadStatus, { count: number; sum: Prisma.Decimal }>();
      for (const lead of this.leads.filter((l) => matches(l, where))) {
        const group = groups.get(lead.status) ?? { count: 0, sum: new Prisma.Decimal(0) };
        group.count += 1;
        group.sum = group.sum.plus(lead.expectedAmount);
        groups.set(lead.status, group);
      }
      return [...groups.entries()].map(([status, group]) => ({
        status,
        _count: { _all: group.count },
        _sum: { expectedAmount: group.sum },
      }));
    },
  };

  /** A snapshot, so later updates do not change what a caller already read. */
  private copyOf<T extends object>(row: T | undefined): T | null {
    return row ? { ...row } : null;
  }

  leadHistory = {
    create: async ({ data }: { data: Omit<HistoryRow, 'id' | 'changedAt'> }) => {
      const row = { id: randomUUID(), changedAt: new Date(this.tick()), ...data };
      this.history.push(row);
      return row;
    },
    findMany: async (args: { where: { leadId?: string; lead?: Where }; take?: number }) =>
      this.rowsWithPeople(this.history, args),
  };

  leadChange = {
    createMany: async ({ data }: { data: Omit<ChangeRow, 'id' | 'changedAt'>[] }) => {
      for (const item of data) {
        this.changes.push({ id: randomUUID(), changedAt: new Date(this.tick()), ...item });
      }
      return { count: data.length };
    },
    findMany: async (args: { where: { leadId?: string; lead?: Where }; take?: number }) =>
      this.rowsWithPeople(this.changes, args),
  };

  /** History or edit rows for one lead (oldest first) or for the leads a user may see (newest first). */
  private rowsWithPeople<T extends { leadId: string; changedById: string; changedAt: Date }>(
    rows: T[],
    args: { where: { leadId?: string; lead?: Where }; take?: number },
  ) {
    const { leadId, lead } = args.where;
    const visible = rows.filter((row) => {
      if (leadId) return row.leadId === leadId;
      const owner = this.leads.find((l) => l.id === row.leadId);
      return !!owner && matches(owner, lead);
    });
    const sorted = [...visible].sort((a, b) =>
      leadId
        ? a.changedAt.getTime() - b.changedAt.getTime()
        : b.changedAt.getTime() - a.changedAt.getTime(),
    );
    return sorted.slice(0, args.take).map((row) => {
      const owner = this.leads.find((l) => l.id === row.leadId);
      return {
        ...row,
        changedBy: this.person(row.changedById),
        lead: owner ? { id: owner.id, customerName: owner.customerName } : null,
      };
    });
  }
}
