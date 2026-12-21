import request from 'supertest';
import { createTestApp, errorMessages, TestContext } from '../support/app';

const DAY = 24 * 60 * 60 * 1000;

describe('API: leads', () => {
  let ctx: TestContext;
  let owner: string;
  let karim: string;
  let sumi: string;
  const http = () => request(ctx.app.getHttpServer());

  const validLead = (assignedToId?: string) => ({
    customerName: 'Rina',
    phone: '01711-000000',
    source: 'PHONE',
    note: 'wedding on 20 Feb',
    expectedAmount: '50000',
    ...(assignedToId ? { assignedToId } : {}),
  });

  const createAs = (token: string, body: Record<string, unknown>) =>
    http().post('/leads').set('Authorization', token).send(body);

  const names = (body: { data: { customerName: string }[] }) =>
    body.data.map((lead) => lead.customerName);

  const moveAs = (token: string, id: string, body: Record<string, unknown>) =>
    http().patch(`/leads/${id}/status`).set('Authorization', token).send(body);

  beforeAll(async () => {
    ctx = await createTestApp();
  });
  beforeEach(async () => {
    ctx.db.reset();
    owner = await ctx.login('Shop Owner');
    karim = await ctx.login('Karim');
    sumi = await ctx.login('Sumi');
  });
  afterAll(() => ctx.app.close());

  describe('POST /leads', () => {
    it('create_ok: the owner saves a lead for a salesperson; phone and money come back normalised', async () => {
      const res = await createAs(owner, validLead(ctx.db.userByName('Karim').id));
      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toMatchObject({
        customerName: 'Rina',
        phone: '+8801711000000',
        source: 'PHONE',
        status: 'NEW',
        expectedAmount: '50000',
        assignedToId: ctx.db.userByName('Karim').id,
        isWaiting: false,
      });
    });

    it('create_salesperson_owns_it: a salesperson lead always belongs to the person who saved it', async () => {
      const res = await createAs(karim, validLead(ctx.db.userByName('Sumi').id));
      expect(res.status).toBe(201);
      expect(res.body.data.assignedToId).toBe(ctx.db.userByName('Karim').id);
    });

    it.each(['01711000000', '01711-000000', '+8801711000000', '8801711000000', '+880 1711-000000'])(
      'duplicate_phone_refused: the same number typed as %s answers 409',
      async (typed) => {
        const first = await createAs(karim, validLead());
        expect(first.status).toBe(201);
        const second = await createAs(sumi, {
          ...validLead(),
          customerName: 'Other',
          phone: typed,
        });
        expect(second.status).toBe(409);
        expect(second.body.error.message).toBe('A lead with this phone number already exists');
      },
    );

    it('create_missing_name: answers 422 and names customerName', async () => {
      const { customerName: removed, ...withoutName } = validLead();
      expect(removed).toBe('Rina');
      const res = await createAs(karim, withoutName);
      expect(res.status).toBe(422);
      expect(errorMessages(res.body).join(' ')).toContain('customerName');
    });

    it('create_bad_amount: answers 422 and names expectedAmount', async () => {
      const res = await createAs(karim, { ...validLead(), expectedAmount: '12.345' });
      expect(res.status).toBe(422);
      expect(errorMessages(res.body).join(' ')).toContain('expectedAmount');
    });

    it('create_bad_source: answers 422 and names source', async () => {
      const res = await createAs(karim, { ...validLead(), source: 'EMAIL' });
      expect(res.status).toBe(422);
      expect(errorMessages(res.body).join(' ')).toContain('source');
    });

    it('create_unknown_field: a field the API does not know answers 422 and names it', async () => {
      const res = await createAs(karim, { ...validLead(), status: 'WON' });
      expect(res.status).toBe(422);
      expect(errorMessages(res.body).join(' ')).toContain('status');
    });

    it('create_not_a_phone: a number that is not a Bangladeshi mobile answers 422', async () => {
      const res = await createAs(karim, { ...validLead(), phone: '12345' });
      expect(res.status).toBe(422);
      expect(errorMessages(res.body).join(' ')).toContain('phone');
    });

    it('create_owner_must_choose_salesperson: the owner without assignedToId answers 422', async () => {
      const res = await createAs(owner, validLead());
      expect(res.status).toBe(422);
      expect(errorMessages(res.body).join(' ')).toContain('assignedToId');
    });

    it('create_assignee_must_be_salesperson: assigning to the owner answers 422', async () => {
      const res = await createAs(owner, validLead(ctx.db.userByName('Shop Owner').id));
      expect(res.status).toBe(422);
      expect(errorMessages(res.body).join(' ')).toContain('assignedToId');
    });

    it('create_without_token: answers 401', async () => {
      const res = await http().post('/leads').send(validLead());
      expect(res.status).toBe(401);
    });
  });

  describe('GET /leads', () => {
    beforeEach(() => {
      const karimId = ctx.db.userByName('Karim').id;
      const sumiId = ctx.db.userByName('Sumi').id;
      ctx.db.addLead({ customerName: 'Rina', phone: '+8801711000000', assignedToId: karimId });
      ctx.db.addLead({
        customerName: 'Tanvir',
        phone: '+8801811222333',
        assignedToId: karimId,
        source: 'FACEBOOK',
        status: 'PROPOSAL_SENT',
      });
      ctx.db.addLead({
        customerName: 'Mitu',
        phone: '+8801911444555',
        assignedToId: sumiId,
        status: 'WON',
      });
    });

    it('list_owner_sees_all_newest_first: three leads, the last saved first, one page of one', async () => {
      const res = await http().get('/leads').set('Authorization', owner);
      expect(res.status).toBe(200);
      expect(names(res.body)).toEqual(['Mitu', 'Tanvir', 'Rina']);
      expect(res.body.meta).toEqual({ page: 1, pageSize: 20, total: 3, totalPages: 1 });
    });

    it('list_salesperson_sees_only_own: Sumi sees only Mitu', async () => {
      const res = await http().get('/leads').set('Authorization', sumi);
      expect(names(res.body)).toEqual(['Mitu']);
      expect(res.body.meta.total).toBe(1);
    });

    it('list_paged: page 2 of size 2 holds the third lead and the meta says so', async () => {
      const res = await http().get('/leads?page=2&pageSize=2').set('Authorization', owner);
      expect(res.status).toBe(200);
      expect(names(res.body)).toEqual(['Rina']);
      expect(res.body.meta).toEqual({ page: 2, pageSize: 2, total: 3, totalPages: 2 });
    });

    it('list_past_the_last_page_is_empty: page 9 answers 200 with no leads', async () => {
      const res = await http().get('/leads?page=9').set('Authorization', owner);
      expect(res.status).toBe(200);
      expect(res.body.data).toEqual([]);
      expect(res.body.meta.total).toBe(3);
    });

    it('list_search_by_phone_part: 01711 finds Rina', async () => {
      const res = await http().get('/leads?search=01711').set('Authorization', owner);
      expect(names(res.body)).toEqual(['Rina']);
    });

    it('list_search_by_name: a part of the name finds the lead, any letter case', async () => {
      const res = await http().get('/leads?search=TAN').set('Authorization', owner);
      expect(names(res.body)).toEqual(['Tanvir']);
    });

    it('list_filter_by_status_and_source: only leads that match both are returned', async () => {
      const res = await http()
        .get('/leads?status=PROPOSAL_SENT&source=FACEBOOK')
        .set('Authorization', owner);
      expect(names(res.body)).toEqual(['Tanvir']);
      expect(res.body.meta.total).toBe(1);
    });

    it.each([
      ['page=0', 'page'],
      ['page=abc', 'page'],
      ['pageSize=101', 'pageSize'],
      ['status=DONE', 'status'],
      ['source=EMAIL', 'source'],
    ])('list_bad_query: ?%s answers 422 and names %s', async (query, field) => {
      const res = await http().get(`/leads?${query}`).set('Authorization', owner);
      expect(res.status).toBe(422);
      expect(errorMessages(res.body).join(' ')).toContain(field);
    });

    it('list_without_token: answers 401', async () => {
      const res = await http().get('/leads');
      expect(res.status).toBe(401);
    });
  });

  describe('GET /leads/:id', () => {
    it('get_one_ok: the assigned salesperson opens it', async () => {
      const created = await createAs(karim, validLead());
      const res = await http().get(`/leads/${created.body.data.id}`).set('Authorization', karim);
      expect(res.status).toBe(200);
      expect(res.body.data.customerName).toBe('Rina');
    });

    it("get_one_other_salesperson: someone else's lead answers 404", async () => {
      const created = await createAs(karim, validLead());
      const res = await http().get(`/leads/${created.body.data.id}`).set('Authorization', sumi);
      expect(res.status).toBe(404);
      expect(res.body.error.message).toBe('Lead not found');
    });

    it('get_one_owner_sees_any: the owner opens any lead', async () => {
      const created = await createAs(karim, validLead());
      const res = await http().get(`/leads/${created.body.data.id}`).set('Authorization', owner);
      expect(res.status).toBe(200);
    });

    it('get_one_unknown: an id nobody has answers 404', async () => {
      const res = await http()
        .get('/leads/6f1c2d3e-4a5b-4c6d-8e7f-0a1b2c3d4e5f')
        .set('Authorization', owner);
      expect(res.status).toBe(404);
    });

    it('get_one_bad_id: an id that is not a UUID answers 422 and names id', async () => {
      const res = await http().get('/leads/not-a-uuid').set('Authorization', owner);
      expect(res.status).toBe(422);
      expect(errorMessages(res.body).join(' ')).toContain('id');
    });
  });

  describe('PATCH /leads/:id (edit)', () => {
    it('edit_ok: the amount changes and the edit is kept with who and the old and new value', async () => {
      const created = await createAs(karim, validLead());
      const id = created.body.data.id as string;
      const res = await http()
        .patch(`/leads/${id}`)
        .set('Authorization', karim)
        .send({ expectedAmount: '60000' });
      expect(res.status).toBe(200);
      expect(res.body.data.expectedAmount).toBe('60000');

      const edits = await http().get(`/leads/${id}/edits`).set('Authorization', owner);
      expect(edits.status).toBe(200);
      expect(edits.body.data).toHaveLength(1);
      expect(edits.body.data[0]).toMatchObject({
        field: 'expectedAmount',
        oldValue: '50000.00',
        newValue: '60000.00',
        changedBy: { name: 'Karim' },
      });
    });

    it('edit_status_not_accepted: status is not an editable field, answers 422', async () => {
      const created = await createAs(karim, validLead());
      const res = await http()
        .patch(`/leads/${created.body.data.id}`)
        .set('Authorization', karim)
        .send({ status: 'WON' });
      expect(res.status).toBe(422);
      expect(errorMessages(res.body).join(' ')).toContain('status');
    });

    it('edit_phone_duplicate: changing to a number another lead has answers 409', async () => {
      await createAs(karim, validLead());
      const other = await createAs(karim, {
        ...validLead(),
        customerName: 'Tanvir',
        phone: '01811222333',
      });
      const res = await http()
        .patch(`/leads/${other.body.data.id}`)
        .set('Authorization', karim)
        .send({ phone: '+8801711000000' });
      expect(res.status).toBe(409);
    });

    it('edit_reassign_salesperson_forbidden: only the owner can change who is in charge, answers 403', async () => {
      const created = await createAs(karim, validLead());
      const res = await http()
        .patch(`/leads/${created.body.data.id}`)
        .set('Authorization', karim)
        .send({ assignedToId: ctx.db.userByName('Sumi').id });
      expect(res.status).toBe(403);
    });

    it('edit_reassign_by_owner: the owner moves the lead to Sumi and Karim no longer sees it', async () => {
      const created = await createAs(karim, validLead());
      const id = created.body.data.id as string;
      const res = await http()
        .patch(`/leads/${id}`)
        .set('Authorization', owner)
        .send({ assignedToId: ctx.db.userByName('Sumi').id });
      expect(res.status).toBe(200);
      const asKarim = await http().get(`/leads/${id}`).set('Authorization', karim);
      expect(asKarim.status).toBe(404);
    });

    it("edit_other_salesperson: someone else's lead answers 404", async () => {
      const created = await createAs(karim, validLead());
      const res = await http()
        .patch(`/leads/${created.body.data.id}`)
        .set('Authorization', sumi)
        .send({ note: 'x' });
      expect(res.status).toBe(404);
    });

    it('edit_closed_lead: a Lost lead cannot be edited, answers 409', async () => {
      const created = await createAs(karim, validLead());
      const id = created.body.data.id as string;
      await moveAs(karim, id, { status: 'PROPOSAL_SENT' });
      await moveAs(karim, id, { status: 'LOST', lostReason: 'Too expensive' });
      const res = await http()
        .patch(`/leads/${id}`)
        .set('Authorization', karim)
        .send({ note: 'late' });
      expect(res.status).toBe(409);
    });
  });

  describe('PATCH /leads/:id/status and GET /leads/:id/history', () => {
    async function leadInProposal() {
      const created = await createAs(karim, validLead());
      const id = created.body.data.id as string;
      await moveAs(karim, id, { status: 'PROPOSAL_SENT' });
      return id;
    }

    it('status_new_to_proposal_ok: moves the lead and writes one history row with who and when', async () => {
      const created = await createAs(karim, validLead());
      const id = created.body.data.id as string;
      const res = await moveAs(karim, id, { status: 'PROPOSAL_SENT' });
      expect(res.status).toBe(200);
      expect(res.body.data.status).toBe('PROPOSAL_SENT');

      const history = await http().get(`/leads/${id}/history`).set('Authorization', owner);
      expect(history.status).toBe(200);
      expect(history.body.data).toHaveLength(1);
      expect(history.body.data[0]).toMatchObject({
        oldStatus: 'NEW',
        newStatus: 'PROPOSAL_SENT',
        changedBy: { name: 'Karim' },
      });
      expect(Number.isNaN(Date.parse(history.body.data[0].changedAt as string))).toBe(false);
    });

    it.each([['WON'], ['LOST']])(
      'status_cannot_skip_a_step: New to %s answers 409 and writes no history',
      async (target) => {
        const created = await createAs(karim, validLead());
        const id = created.body.data.id as string;
        const res = await moveAs(karim, id, { status: target, lostReason: 'x' });
        expect(res.status).toBe(409);
        const history = await http().get(`/leads/${id}/history`).set('Authorization', owner);
        expect(history.body.data).toEqual([]);
      },
    );

    it('status_lost_needs_a_reason: answers 422 and names lostReason; the lead stays open', async () => {
      const id = await leadInProposal();
      const res = await moveAs(karim, id, { status: 'LOST' });
      expect(res.status).toBe(422);
      expect(errorMessages(res.body).join(' ')).toContain('lostReason');
      const lead = await http().get(`/leads/${id}`).set('Authorization', karim);
      expect(lead.body.data.status).toBe('PROPOSAL_SENT');
    });

    it('status_lost_with_reason: the reason is kept', async () => {
      const id = await leadInProposal();
      const res = await moveAs(karim, id, { status: 'LOST', lostReason: 'Too expensive' });
      expect(res.status).toBe(200);
      expect(res.body.data).toMatchObject({ status: 'LOST', lostReason: 'Too expensive' });
    });

    it('status_closed_lead_is_immutable: a Won lead cannot move again, answers 409', async () => {
      const id = await leadInProposal();
      await moveAs(karim, id, { status: 'WON' });
      const res = await moveAs(karim, id, { status: 'LOST', lostReason: 'changed my mind' });
      expect(res.status).toBe(409);
    });

    it('status_unknown_value: answers 422 and names status', async () => {
      const id = await leadInProposal();
      const res = await moveAs(karim, id, { status: 'DONE' });
      expect(res.status).toBe(422);
      expect(errorMessages(res.body).join(' ')).toContain('status');
    });

    it("status_other_salesperson: someone else's lead answers 404 for the move and its history", async () => {
      const id = await leadInProposal();
      const move = await moveAs(sumi, id, { status: 'WON' });
      const history = await http().get(`/leads/${id}/history`).set('Authorization', sumi);
      expect(move.status).toBe(404);
      expect(history.status).toBe(404);
    });
  });

  describe('Waiting mark', () => {
    it('waiting_after_seven_days: an open lead untouched for 7 days is Waiting, 6 days is not', async () => {
      const karimId = ctx.db.userByName('Karim').id;
      ctx.db.addLead({
        customerName: 'Old',
        phone: '+8801711111111',
        assignedToId: karimId,
        statusChangedAt: new Date(Date.now() - 7 * DAY - 60_000),
      });
      ctx.db.addLead({
        customerName: 'Recent',
        phone: '+8801722222222',
        assignedToId: karimId,
        statusChangedAt: new Date(Date.now() - 6 * DAY),
      });
      const res = await http().get('/leads').set('Authorization', karim);
      const waiting = Object.fromEntries(
        res.body.data.map((l: { customerName: string; isWaiting: boolean }) => [
          l.customerName,
          l.isWaiting,
        ]),
      );
      expect(waiting).toEqual({ Old: true, Recent: false });
    });
  });
});
