const BASE = import.meta.env.VITE_API_URL || '/api/v1';

let accessToken: string | null = sessionStorage.getItem('access_token');
let refreshToken: string | null = localStorage.getItem('refresh_token');

export function setTokens(access: string | null, refresh?: string | null) {
  accessToken = access;
  if (access) sessionStorage.setItem('access_token', access);
  else sessionStorage.removeItem('access_token');

  if (refresh !== undefined) {
    refreshToken = refresh;
    if (refresh) localStorage.setItem('refresh_token', refresh);
    else localStorage.removeItem('refresh_token');
  }
}

export const hasSession = () => !!refreshToken;

export class ApiError extends Error {
  constructor(public status: number, public code: string, message: string) {
    super(message);
  }
}

async function raw(path: string, init: RequestInit = {}, retry = true): Promise<any> {
  const res = await fetch(BASE + path, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      ...(init.headers || {}),
    },
  });

  // access token หมดอายุ -> ลอง refresh หนึ่งครั้ง
  if (res.status === 401 && retry && refreshToken && path !== '/auth/refresh') {
    const ok = await tryRefresh();
    if (ok) return raw(path, init, false);
  }

  if (res.status === 204) return null;
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    const e = body.error || {};
    throw new ApiError(res.status, e.code || 'ERROR', e.message || 'เกิดข้อผิดพลาด');
  }
  return body;
}

async function tryRefresh(): Promise<boolean> {
  try {
    const res = await fetch(BASE + '/auth/refresh', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refresh_token: refreshToken }),
    });
    if (!res.ok) {
      setTokens(null, null);
      return false;
    }
    const { data } = await res.json();
    setTokens(data.access_token);
    return true;
  } catch {
    return false;
  }
}

export const api = {
  get: (p: string) => raw(p).then((r) => r),
  post: (p: string, body?: unknown) =>
    raw(p, { method: 'POST', body: body ? JSON.stringify(body) : undefined }),
  patch: (p: string, body: unknown) => raw(p, { method: 'PATCH', body: JSON.stringify(body) }),
  del: (p: string) => raw(p, { method: 'DELETE' }),
};
