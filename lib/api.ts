import type { NewPickupInput, Pickup } from './types';

async function jsonFetch<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...(init?.headers || {}) },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error((data as { error?: string }).error || 'حصلت مشكلة، جرب تاني');
  }
  return data as T;
}

export function createPickup(input: NewPickupInput) {
  return jsonFetch<{ pickup: Pickup }>('/api/pickups', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export function getPickup(id: string) {
  return jsonFetch<{ pickup: Pickup }>(`/api/pickups/${encodeURIComponent(id)}`);
}

export function listByPhone(phone: string) {
  return jsonFetch<{ pickups: Pickup[] }>(`/api/pickups?phone=${encodeURIComponent(phone)}`);
}

export function cancelPickup(id: string, phone: string) {
  return jsonFetch<{ pickup: Pickup }>(`/api/pickups/${encodeURIComponent(id)}/cancel`, {
    method: 'POST',
    body: JSON.stringify({ phone }),
  });
}

export function collectorList(code: string, scope: string) {
  return jsonFetch<{ pickups: Pickup[] }>(
    `/api/collector?code=${encodeURIComponent(code)}&scope=${encodeURIComponent(scope)}`,
  );
}

export function releasePickup(id: string, code: string) {
  return jsonFetch<{ pickup: Pickup }>(`/api/pickups/${encodeURIComponent(id)}/release`, {
    method: 'POST',
    body: JSON.stringify({ code }),
  });
}

export function collectorAdvance(code: string, id: string, status: string) {
  return jsonFetch<{ pickup: Pickup }>(`/api/collector/${encodeURIComponent(id)}/status`, {
    method: 'POST',
    body: JSON.stringify({ code, status }),
  });
}
