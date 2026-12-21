import { describe, expect, it, vi } from 'vitest';
import {
  api,
  ApiError,
  clearSession,
  loadSession,
  request,
  saveSession,
  type Session,
} from './api';

function memoryStorage(): Storage {
  const data = new Map<string, string>();
  return {
    get length() {
      return data.size;
    },
    clear: () => data.clear(),
    getItem: (key) => data.get(key) ?? null,
    key: (index) => [...data.keys()][index] ?? null,
    removeItem: (key) => void data.delete(key),
    setItem: (key, value) => void data.set(key, value),
  };
}

function reply(body: unknown, status = 200): typeof fetch {
  return vi.fn().mockResolvedValue({
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  }) as unknown as typeof fetch;
}

const session: Session = {
  token: 'abc',
  user: { id: 'u1', name: 'Karim', email: 'karim@acmeblooms.test', role: 'SALESPERSON' },
};

describe('session storage', () => {
  it('saves, loads and clears a session', () => {
    const storage = memoryStorage();
    expect(loadSession(storage)).toBeNull();
    saveSession(session, storage);
    expect(loadSession(storage)).toEqual(session);
    clearSession(storage);
    expect(loadSession(storage)).toBeNull();
  });

  it('ignores a broken saved user', () => {
    const storage = memoryStorage();
    storage.setItem('crm.token', 'abc');
    storage.setItem('crm.user', '{not json');
    expect(loadSession(storage)).toBeNull();
  });
});

describe('request', () => {
  it('unwraps data and sends the token', async () => {
    const fetcher = reply({ success: true, data: [{ id: 1 }] });
    const result = await request<unknown[]>('/leads', { token: 'tok' }, fetcher);
    expect(result).toEqual([{ id: 1 }]);
    const [url, init] = (fetcher as unknown as ReturnType<typeof vi.fn>).mock.calls[0];
    expect(url).toMatch(/\/leads$/);
    expect(init.headers.Authorization).toBe('Bearer tok');
  });

  it('sends a JSON body', async () => {
    const fetcher = reply({ success: true, data: {} });
    await request('/leads', { method: 'POST', body: { a: 1 } }, fetcher);
    const init = (fetcher as unknown as ReturnType<typeof vi.fn>).mock.calls[0][1];
    expect(init.method).toBe('POST');
    expect(init.body).toBe('{"a":1}');
  });

  it('duplicate_phone_refused: shows the API message and status', async () => {
    const fetcher = reply(
      {
        success: false,
        error: { statusCode: 409, message: 'A lead with this phone number already exists' },
      },
      409,
    );
    await expect(request('/leads', {}, fetcher)).rejects.toMatchObject({
      statusCode: 409,
      message: 'A lead with this phone number already exists',
    });
  });

  it('joins a list of validation messages', async () => {
    const fetcher = reply(
      { success: false, error: { statusCode: 400, message: ['a is wrong', 'b is wrong'] } },
      400,
    );
    await expect(request('/leads', {}, fetcher)).rejects.toThrow('a is wrong, b is wrong');
  });

  it('explains when the server cannot be reached', async () => {
    const fetcher = vi.fn().mockRejectedValue(new Error('down')) as unknown as typeof fetch;
    await expect(request('/leads', {}, fetcher)).rejects.toBeInstanceOf(ApiError);
    await expect(request('/leads', {}, fetcher)).rejects.toThrow(/Cannot reach the server/);
  });

  it('expired_token_returns_to_login: a 401 with a token clears the session and opens login', async () => {
    const assign = vi.fn();
    const removeItem = vi.fn();
    vi.stubGlobal('window', { location: { assign } });
    vi.stubGlobal('localStorage', { removeItem });
    try {
      const fetcher = vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({ success: false, error: { statusCode: 401, message: 'Unauthorized' } }),
          {
            status: 401,
          },
        ),
      ) as unknown as typeof fetch;
      await expect(request('/leads', { token: 'old' }, fetcher)).rejects.toMatchObject({
        statusCode: 401,
      });
      expect(assign).toHaveBeenCalledWith('/login');
      expect(removeItem).toHaveBeenCalled();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('wrong_login_does_not_redirect: a 401 without a token only shows the message', async () => {
    const assign = vi.fn();
    vi.stubGlobal('window', { location: { assign } });
    try {
      const fetcher = vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            success: false,
            error: { statusCode: 401, message: 'Invalid email or password' },
          }),
          {
            status: 401,
          },
        ),
      ) as unknown as typeof fetch;
      await expect(request('/auth/login', { method: 'POST' }, fetcher)).rejects.toThrow(
        'Invalid email or password',
      );
      expect(assign).not.toHaveBeenCalled();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('copes with a body that is not JSON', async () => {
    const fetcher = vi.fn().mockResolvedValue({
      ok: false,
      status: 502,
      json: async () => {
        throw new Error('not json');
      },
    }) as unknown as typeof fetch;
    await expect(request('/leads', {}, fetcher)).rejects.toThrow('Request failed (502)');
  });
});

describe('api helpers', () => {
  it('build the right paths', async () => {
    const calls: string[] = [];
    const original = globalThis.fetch;
    globalThis.fetch = vi.fn().mockImplementation(async (url: string, init: RequestInit) => {
      calls.push(`${init.method} ${url.replace(/^https?:\/\/[^/]+/, '')}`);
      return { ok: true, status: 200, json: async () => ({ success: true, data: [] }) };
    }) as unknown as typeof fetch;
    try {
      await api.login('a@b.test', 'pw');
      await api.users('t');
      await api.leadsPage('t');
      await api.leadsPage('t', {
        search: 'rin a',
        status: 'NEW',
        source: 'PHONE',
        page: 2,
        pageSize: 5,
      });
      await api.lead('t', 'id1');
      await api.createLead('t', {
        customerName: 'R',
        phone: '01711000000',
        source: 'PHONE',
        expectedAmount: '5',
      });
      await api.changeStatus('t', 'id1', 'LOST', 'Too expensive');
      await api.changeStatus('t', 'id1', 'WON');
      await api.history('t', 'id1');
      await api.updateLead('t', 'id1', { note: 'call back' });
      await api.edits('t', 'id1');
      await api.stats('t');
    } finally {
      globalThis.fetch = original;
    }
    expect(calls).toEqual([
      'POST /auth/login',
      'GET /users',
      'GET /leads',
      'GET /leads?search=rin+a&status=NEW&source=PHONE&page=2&pageSize=5',
      'GET /leads/id1',
      'POST /leads',
      'PATCH /leads/id1/status',
      'PATCH /leads/id1/status',
      'GET /leads/id1/history',
      'PATCH /leads/id1',
      'GET /leads/id1/edits',
      'GET /dashboard/stats',
    ]);
  });

  it('allLeads reads every page until the last one', async () => {
    const original = globalThis.fetch;
    const urls: string[] = [];
    globalThis.fetch = vi.fn().mockImplementation(async (url: string) => {
      urls.push(url.replace(/^https?:\/\/[^/]+/, ''));
      const page = Number(new URL(url).searchParams.get('page'));
      return {
        ok: true,
        status: 200,
        json: async () => ({
          success: true,
          data: [{ id: 'lead' + page }],
          meta: { page, pageSize: 100, total: 150, totalPages: 2 },
        }),
      };
    }) as unknown as typeof fetch;
    try {
      const all = await api.allLeads('t');
      expect(all.map((lead) => lead.id)).toEqual(['lead1', 'lead2']);
      expect(urls).toEqual(['/leads?page=1&pageSize=100', '/leads?page=2&pageSize=100']);
    } finally {
      globalThis.fetch = original;
    }
  });
});
