import { apply, createWorld, Who, World } from './helpers';

let world: World;
beforeAll(async () => {
  world = await createWorld();
  for (const who of ['employee', 'bangla', 'outsider'] as const) await apply(world, who, '2026-07-05', '2026-07-05');
});
afterAll(() => world.app.close());

async function names(who: Who, path: string): Promise<string[]> {
  const response = await world.as[who].get(path).expect(200);
  return response.body.items.map((item: { requester?: { name: string }; user?: { name: string } }) =>
    (item.requester ?? item.user)!.name,
  );
}

describe('records', () => {
  it('QA-40 shows the HR officer every record without editing', async () => {
    expect((await names('hr', '/leave-requests?scope=all')).sort()).toHaveLength(3);
    expect(await names('hr', '/balances?scope=all')).toHaveLength(6);
    const response = await world.as.hr.get('/leave-requests?scope=all').expect(200);
    expect(response.body.items.every((item: { can_decide: boolean; can_cancel: boolean }) => !item.can_decide && !item.can_cancel)).toBe(true);
    await world.as.hr.patch(`/leave-requests/${response.body.items[0].id}`).send({ status: 'APPROVED' }).expect(404);
  });

  it('QA-44 shows a manager only their team’s records', async () => {
    expect((await names('manager', '/leave-requests?scope=team')).sort()).toEqual(['Rahima Begum', 'মোঃ সাইফুল ইসলাম']);
    expect(await names('manager', '/balances?scope=team')).toEqual(['Nasrin Akter', 'Rahima Begum', 'মোঃ সাইফুল ইসলাম']);
  });

  it('QA-45 finds an employee by a Bangla name', async () => {
    const search = encodeURIComponent('সাইফুল');
    expect(await names('manager', `/leave-requests?scope=team&search=${search}`)).toEqual(['মোঃ সাইফুল ইসলাম']);
    expect(await names('hr', `/balances?scope=all&search=${search}`)).toEqual(['মোঃ সাইফুল ইসলাম']);
    expect(await names('hr', '/leave-requests?scope=all&search=rahima')).toEqual(['Rahima Begum']);
  });

  it('QA-46 does not find people outside the manager’s team', async () => {
    expect(await names('manager', '/leave-requests?scope=team&search=Jamal')).toEqual([]);
    expect(await names('manager', '/balances?scope=team&search=Jamal')).toEqual([]);
    expect(await names('manager', '/leave-requests?scope=to-decide&search=Jamal')).toEqual([]);
  });
});
