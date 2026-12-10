const KEY = 'zbalty:pickups';
const OLD_KEY = 'sheelha:pickups';
const PHONE_KEY = 'zbalty:phone';
const OLD_PHONE_KEY = 'sheelha:phone';

/**
 * Read a key, and the first time it is seen move the value over from the name
 * the service used before it was called zbalty. A device that used the old
 * build keeps its saved list instead of looking empty.
 */
function readMigrated(store: Storage, key: string, oldKey: string): string | null {
  const value = store.getItem(key);
  if (value !== null) return value;
  const old = store.getItem(oldKey);
  if (old === null) return null;
  try {
    store.setItem(key, old);
    store.removeItem(oldKey);
  } catch {
    // storage full or blocked: the value is still returned below
  }
  return old;
}

export function savedIds(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = readMigrated(window.localStorage, KEY, OLD_KEY);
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
  return readMigrated(window.localStorage, PHONE_KEY, OLD_PHONE_KEY) || '';
}

export function savePhone(phone: string) {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(PHONE_KEY, phone);
}
