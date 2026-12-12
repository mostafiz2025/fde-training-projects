/** Stands in for the /api proxy. Each route answers with a status and a body. */
export type Routes = Record<string, [number, unknown] | (() => [number, unknown])>;

export function fakeApi(routes: Routes) {
  const calls: { method: string; path: string; body?: unknown }[] = [];
  globalThis.fetch = jest.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    const method = init?.method ?? 'GET';
    const path = String(input).replace(/^\/api/, '');
    calls.push({ method, path, body: init?.body ? JSON.parse(String(init.body)) : undefined });
    const route = routes[`${method} ${path.split('?')[0]}`];
    const [status, body] = typeof route === 'function' ? route() : (route ?? [404, { message: 'Not found.' }]);
    return { status, ok: status < 400, json: async () => body } as Response;
  });
  return calls;
}

export const REQUEST = {
  id: 'r1',
  requester: { id: 'u1', name: 'মোঃ সাইফুল ইসলাম' },
  leave_type: { id: 't1', name: 'Casual' },
  start_date: '2026-07-05',
  end_date: '2026-07-07',
  working_days: 3,
  reason: 'Family visit',
  status: 'PENDING',
  created_at: '2026-06-14T18:30:00.000Z',
  decision: null,
  can_decide: false,
  can_cancel: false,
  can_download_letter: false,
};

export const page = <T,>(items: T[]) => ({ items, page: 1, page_size: 20, total: items.length });
