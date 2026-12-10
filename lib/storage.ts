const KEY = 'sheelha:pickups';

export function savedIds(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(KEY);
    const list = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

export function saveId(id: string) {
  if (typeof window === 'undefined') return;
  const list = savedIds().filter((x) => x !== id);
  list.unshift(id);
  window.localStorage.setItem(KEY, JSON.stringify(list.slice(0, 50)));
}

export function savedPhone(): string {
  if (typeof window === 'undefined') return '';
  return window.localStorage.getItem('sheelha:phone') || '';
}

export function savePhone(phone: string) {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem('sheelha:phone', phone);
}
