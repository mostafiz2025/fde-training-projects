import { Prisma } from '@prisma/client';
import request from 'supertest';
import { createTestApp, TestContext } from '../support/app';

describe('API: dashboard', () => {
  let ctx: TestContext;
  const http = () => request(ctx.app.getHttpServer());

  beforeAll(async () => {
    ctx = await createTestApp();
  });
  beforeEach(() => ctx.db.reset());
  afterAll(() => ctx.app.close());

  const money = (value: string) => ({ expectedAmount: new Prisma.Decimal(value) });

  function seed() {
    const karimId = ctx.db.userByName('Karim').id;
    const sumiId = ctx.db.userByName('Sumi').id;
    ctx.db.addLead({ phone: '+8801711000001', assignedToId: karimId, ...money('0.10') });
    ctx.db.addLead({ phone: '+8801711000002', assignedToId: karimId, ...money('0.20') });
    ctx.db.addLead({
      phone: '+8801711000003',
      assignedToId: sumiId,
      status: 'WON',
      ...money('80000'),
    });
  }

  async function karimSavesRina() {
    const karim = await ctx.login('Karim');
    const created = await http().post('/leads').set('Authorization', karim).send({
      customerName: 'Rina',
      phone: '01711000000',
      source: 'PHONE',
      expectedAmount: '100',
    });
    return { karim, id: created.body.data.id as string };
  }

  it('stats_count_and_exact_total: every status has a row; 0.10 + 0.20 is exactly 0.30', async () => {
    seed();
    const res = await http()
      .get('/dashboard/stats')
      .set('Authorization', await ctx.login('Shop Owner'));
    expect(res.status).toBe(200);
    expect(res.body.data).toEqual([
      { status: 'NEW', count: 2, totalExpectedAmount: '0.30' },
      { status: 'PROPOSAL_SENT', count: 0, totalExpectedAmount: '0.00' },
      { status: 'WON', count: 1, totalExpectedAmount: '80000.00' },
      { status: 'LOST', count: 0, totalExpectedAmount: '0.00' },
    ]);
  });

  it('stats_salesperson_sees_own_numbers: Sumi counts only her Won lead', async () => {
    seed();
    const res = await http()
      .get('/dashboard/stats')
      .set('Authorization', await ctx.login('Sumi'));
    expect(res.status).toBe(200);
    const row = (status: string) =>
      res.body.data.find((r: { status: string }) => r.status === status);
    expect(row('NEW').count).toBe(0);
    expect(row('WON').count).toBe(1);
  });

  it('stats_without_token: answers 401', async () => {
    const res = await http().get('/dashboard/stats');
    expect(res.status).toBe(401);
  });

  it('activity_lists_moves_and_edits_newest_first: both kinds appear with the person and the lead', async () => {
    const { karim, id } = await karimSavesRina();
    await http().patch(`/leads/${id}`).set('Authorization', karim).send({ expectedAmount: '200' });
    await http()
      .patch(`/leads/${id}/status`)
      .set('Authorization', karim)
      .send({ status: 'PROPOSAL_SENT' });

    const res = await http().get('/dashboard/activity').set('Authorization', karim);
    expect(res.status).toBe(200);
    expect(res.body.data.map((row: { kind: string }) => row.kind)).toEqual(['STATUS', 'EDIT']);
    expect(res.body.data[0]).toMatchObject({
      customerName: 'Rina',
      newValue: 'PROPOSAL_SENT',
      changedBy: { name: 'Karim' },
    });
  });

  it("activity_salesperson_sees_own_leads_only: Sumi sees nothing of Karim's lead", async () => {
    const { karim, id } = await karimSavesRina();
    await http()
      .patch(`/leads/${id}/status`)
      .set('Authorization', karim)
      .send({ status: 'PROPOSAL_SENT' });
    const res = await http()
      .get('/dashboard/activity')
      .set('Authorization', await ctx.login('Sumi'));
    expect(res.status).toBe(200);
    expect(res.body.data).toEqual([]);
  });
});
