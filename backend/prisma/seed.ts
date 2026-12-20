import { LeadSource, LeadStatus, PrismaClient, Role } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const DAY_MS = 24 * 60 * 60 * 1000;

/** Demo accounts. These passwords are fake and for local trying only. */
const DEMO_PASSWORD = process.env.SEED_PASSWORD ?? 'Password@123';

async function upsertUser(name: string, email: string, role: Role) {
  const password = await bcrypt.hash(DEMO_PASSWORD, 10);
  return prisma.user.upsert({
    where: { email },
    update: {},
    create: { name, email, role, password },
  });
}

async function upsertLead(data: {
  customerName: string;
  phone: string;
  source: LeadSource;
  note: string;
  expectedAmount: string;
  status: LeadStatus;
  lostReason?: string;
  assignedToId: string;
  daysAgo: number;
}) {
  const { daysAgo, ...fields } = data;
  const when = new Date(Date.now() - daysAgo * DAY_MS);
  return prisma.lead.upsert({
    where: { phone: fields.phone },
    update: {},
    create: { ...fields, createdAt: when, updatedAt: when, statusChangedAt: when },
  });
}

async function main(): Promise<void> {
  const owner = await upsertUser('Shop Owner', 'owner@acmeblooms.test', Role.OWNER);
  const karim = await upsertUser('Karim', 'karim@acmeblooms.test', Role.SALESPERSON);
  const sumi = await upsertUser('Sumi', 'sumi@acmeblooms.test', Role.SALESPERSON);

  await upsertLead({
    customerName: 'Rina',
    phone: '+8801711000000',
    source: LeadSource.PHONE,
    note: 'Wedding on 20 Feb',
    expectedAmount: '50000.00',
    status: LeadStatus.NEW,
    assignedToId: karim.id,
    daysAgo: 9,
  });
  await upsertLead({
    customerName: 'Tanvir',
    phone: '+8801811222333',
    source: LeadSource.FACEBOOK,
    note: 'Birthday stage decoration',
    expectedAmount: '40000.00',
    status: LeadStatus.PROPOSAL_SENT,
    assignedToId: karim.id,
    daysAgo: 2,
  });
  await upsertLead({
    customerName: 'Mitu',
    phone: '+8801911444555',
    source: LeadSource.WEBSITE,
    note: 'Reception flowers',
    expectedAmount: '80000.00',
    status: LeadStatus.WON,
    assignedToId: sumi.id,
    daysAgo: 12,
  });
  await upsertLead({
    customerName: 'Nasir',
    phone: '+8801611666777',
    source: LeadSource.PHONE,
    note: 'Office opening',
    expectedAmount: '20000.00',
    status: LeadStatus.LOST,
    lostReason: 'Too expensive',
    assignedToId: sumi.id,
    daysAgo: 5,
  });
  await upsertLead({
    customerName: 'Farhana',
    phone: '+8801511888999',
    source: LeadSource.FACEBOOK,
    note: 'Engagement ceremony',
    expectedAmount: '60000.00',
    status: LeadStatus.NEW,
    assignedToId: sumi.id,
    daysAgo: 1,
  });

  console.log(`Seed done. Owner: ${owner.email}. Demo password: see README.`);
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
