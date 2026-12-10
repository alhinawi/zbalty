export interface Account {
  id: string;
  name: string;
  email: string;
  phone: string;
  area: string;
  address: string;
  createdAt: string;
}

async function authFetch<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...(init?.headers || {}) },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error((data as { error?: string }).error || 'حصلت مشكلة، جرب تاني');
  return data as T;
}

export function me() {
  return authFetch<{ user: Account | null }>('/api/auth/me');
}

export function signup(input: { name: string; email: string; password: string; phone?: string }) {
  return authFetch<{ user: Account }>('/api/auth/signup', { method: 'POST', body: JSON.stringify(input) });
}

export function login(input: { email: string; password: string }) {
  return authFetch<{ user: Account }>('/api/auth/login', { method: 'POST', body: JSON.stringify(input) });
}

export function googleSignIn(credential: string) {
  return authFetch<{ user: Account }>('/api/auth/google', {
    method: 'POST',
    body: JSON.stringify({ credential }),
  });
}

export function logout() {
  return authFetch<{ ok: boolean }>('/api/auth/logout', { method: 'POST' });
}

export function updateMe(input: { name?: string; phone?: string; area?: string; address?: string }) {
  return authFetch<{ user: Account }>('/api/auth/me', { method: 'PATCH', body: JSON.stringify(input) });
}
