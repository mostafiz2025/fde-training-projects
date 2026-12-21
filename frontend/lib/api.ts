import type {
  ActivityEntry,
  EditEntry,
  HistoryEntry,
  Lead,
  LeadEditBody,
  LeadSource,
  LeadStatus,
  PageMeta,
  SessionUser,
  StageStats,
  UserSummary,
} from './types';

export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001';

const TOKEN_KEY = 'crm.token';
const USER_KEY = 'crm.user';

export class ApiError extends Error {
  constructor(
    public readonly statusCode: number,
    message: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export interface Session {
  token: string;
  user: SessionUser;
}

export function saveSession(session: Session, storage: Storage = localStorage): void {
  storage.setItem(TOKEN_KEY, session.token);
  storage.setItem(USER_KEY, JSON.stringify(session.user));
}

export function loadSession(storage: Storage = localStorage): Session | null {
  const token = storage.getItem(TOKEN_KEY);
  const rawUser = storage.getItem(USER_KEY);
  if (!token || !rawUser) return null;
  try {
    return { token, user: JSON.parse(rawUser) as SessionUser };
  } catch {
    return null;
  }
}

export function clearSession(storage: Storage = localStorage): void {
  storage.removeItem(TOKEN_KEY);
  storage.removeItem(USER_KEY);
}

type FetchLike = typeof fetch;

/** An expired or rejected token: forget it and send the person to the login screen. */
export function endExpiredSession(): void {
  if (typeof window === 'undefined') return;
  clearSession();
  window.location.assign('/login');
}

/** Call the API and keep { data, meta } (meta is set on paged lists). Throws ApiError with the API's message. */
export async function requestPage<T>(
  path: string,
  options: { method?: string; body?: unknown; token?: string | null } = {},
  fetcher: FetchLike = fetch,
): Promise<{ data: T; meta?: PageMeta }> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (options.token) headers.Authorization = `Bearer ${options.token}`;

  let response: Response;
  try {
    response = await fetcher(`${API_URL}${path}`, {
      method: options.method ?? 'GET',
      headers,
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
    });
  } catch {
    throw new ApiError(0, 'Cannot reach the server. Check that the API is running.');
  }

  let payload: {
    success?: boolean;
    data?: T;
    meta?: PageMeta;
    error?: { statusCode?: number; message?: string | string[] };
  } = {};
  try {
    payload = await response.json();
  } catch {
    // an empty or non-JSON body keeps the defaults
  }

  if (response.status === 401 && options.token) endExpiredSession();

  if (!response.ok || payload.success === false) {
    const raw = payload.error?.message;
    const message = Array.isArray(raw)
      ? raw.join(', ')
      : (raw ?? `Request failed (${response.status})`);
    throw new ApiError(payload.error?.statusCode ?? response.status, message);
  }
  return { data: payload.data as T, meta: payload.meta };
}

/** Call the API and unwrap { success, data }. */
export async function request<T>(
  path: string,
  options: { method?: string; body?: unknown; token?: string | null } = {},
  fetcher: FetchLike = fetch,
): Promise<T> {
  return (await requestPage<T>(path, options, fetcher)).data;
}

export interface LeadQuery {
  search?: string;
  status?: LeadStatus | '';
  source?: LeadSource | '';
  page?: number;
  pageSize?: number;
}

export const MAX_PAGE_SIZE = 100;

function leadsPath(query: LeadQuery): string {
  const params = new URLSearchParams();
  if (query.search) params.set('search', query.search);
  if (query.status) params.set('status', query.status);
  if (query.source) params.set('source', query.source);
  if (query.page) params.set('page', String(query.page));
  if (query.pageSize) params.set('pageSize', String(query.pageSize));
  const text = params.toString();
  return `/leads${text ? `?${text}` : ''}`;
}

export const api = {
  login: (email: string, password: string) =>
    request<{ accessToken: string; user: SessionUser }>('/auth/login', {
      method: 'POST',
      body: { email, password },
    }),
  users: (token: string) => request<UserSummary[]>('/users', { token }),
  leadsPage: (token: string, query: LeadQuery = {}) =>
    requestPage<Lead[]>(leadsPath(query), { token }),
  /** Every lead, read page by page (the board needs them all). */
  allLeads: async (token: string): Promise<Lead[]> => {
    const all: Lead[] = [];
    for (let page = 1; ; page += 1) {
      const result = await requestPage<Lead[]>(leadsPath({ page, pageSize: MAX_PAGE_SIZE }), {
        token,
      });
      all.push(...result.data);
      if (page >= (result.meta?.totalPages ?? 1)) return all;
    }
  },
  lead: (token: string, id: string) => request<Lead>(`/leads/${id}`, { token }),
  createLead: (
    token: string,
    body: {
      customerName: string;
      phone: string;
      source: LeadSource;
      note?: string;
      expectedAmount: string;
      assignedToId?: string;
    },
  ) => request<Lead>('/leads', { method: 'POST', body, token }),
  updateLead: (token: string, id: string, body: LeadEditBody) =>
    request<Lead>(`/leads/${id}`, { method: 'PATCH', body, token }),
  edits: (token: string, id: string) => request<EditEntry[]>(`/leads/${id}/edits`, { token }),
  changeStatus: (token: string, id: string, status: LeadStatus, lostReason?: string) =>
    request<Lead>(`/leads/${id}/status`, {
      method: 'PATCH',
      body: lostReason ? { status, lostReason } : { status },
      token,
    }),
  history: (token: string, id: string) =>
    request<HistoryEntry[]>(`/leads/${id}/history`, { token }),
  stats: (token: string) => request<StageStats[]>('/dashboard/stats', { token }),
  activity: (token: string) => request<ActivityEntry[]>('/dashboard/activity', { token }),
};
