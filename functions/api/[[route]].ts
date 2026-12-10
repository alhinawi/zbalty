import { Hono } from 'hono';
import { getCookie, setCookie, deleteCookie } from 'hono/cookie';
import { GOOGLE_CLIENT_ID } from '../../lib/config';
import { verifyGoogleIdToken } from './_google';

type Env = {
  REQUESTS: KVNamespace;
  COLLECTOR_CODE?: string;
  ORDER?: DurableObjectNamespace;
};

interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  area?: string;
  address?: string;
  salt: string;
  hash: string;
  createdAt: string;
  googleSub?: string;
}

type Slot = 'morning' | 'afternoon' | 'evening';
type Status = 'new' | 'accepted' | 'onway' | 'done' | 'cancelled';

interface Pickup {
  id: string;
  name: string;
  phone: string;
  area: string;
  address: string;
  landmark?: string;
  date: string;
  slot: Slot;
  bags: number;
  shilas: number;
  notes?: string;
  price: number;
  collectorShare: number;
  appShare: number;
  userId?: string;
  status: Status;
  collector?: string;
  acceptedAt?: string;
  createdAt: string;
  updatedAt: string;
  history: { status: Status; at: string }[];
}

const SLOTS: Slot[] = ['morning', 'afternoon', 'evening'];
// الفلوس: الشيلة الواحدة 10 للجامع + 2 للتطبيق = 12 على العميل، والشيلة بتشيل كيسين
const MONEY = {
  collectorPerShila: 10,
  appPerShila: 2,
  customerPerShila: 12,
  bagsPerShila: 2,
  maxBags: 10,
};
const PHONE_RE = /^01[0125][0-9]{8}$/;
const ID_ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';

// اللي بيرجع للعميل: من غير رقم موبايل ولا رقم الحساب.
// الرقم بيتشاف في شاشة المندوب بس، وهي محمية بالكود.
function publicPickup(pickup: Pickup) {
  const { phone, userId, ...rest } = pickup;
  return rest;
}

function shilasFor(bags: number): number {
  return Math.max(1, Math.ceil(bags / MONEY.bagsPerShila));
}

function newId(): string {
  const bytes = new Uint8Array(6);
  crypto.getRandomValues(bytes);
  let out = '';
  for (const b of bytes) out += ID_ALPHABET[b % ID_ALPHABET.length];
  return out;
}

function cairoToday(): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Africa/Cairo',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

function clean(value: unknown, max: number): string {
  return typeof value === 'string' ? value.trim().slice(0, max) : '';
}

const app = new Hono<{ Bindings: Env }>().basePath('/api');

app.get('/health', (c) => c.json({ ok: true }));

app.post('/pickups', async (c) => {
  const body = (await c.req.json().catch(() => ({}))) as Record<string, unknown>;
  const name = clean(body.name, 60);
  const phone = clean(body.phone, 15);
  const area = clean(body.area, 60);
  const address = clean(body.address, 160);
  const landmark = clean(body.landmark, 80);
  const notes = clean(body.notes, 300);
  const date = clean(body.date, 10);
  const slot = clean(body.slot, 12) as Slot;
  const bags = Number(body.bags);

  if (name.length < 3) return c.json({ error: 'اكتب اسمك بالكامل' }, 400);
  if (!PHONE_RE.test(phone)) return c.json({ error: 'رقم الموبايل لازم يبقى 11 رقم ويبدأ ب 01' }, 400);
  if (area.length < 2) return c.json({ error: 'اكتب المنطقة أو القرية' }, 400);
  if (address.length < 5) return c.json({ error: 'اكتب الشارع ووصف البيت' }, 400);
  if (!SLOTS.includes(slot)) return c.json({ error: 'اختار ميعاد صحيح' }, 400);
  if (!Number.isInteger(bags) || bags < 1 || bags > MONEY.maxBags) {
    return c.json({ error: 'عدد الأكياس مش صح' }, 400);
  }
  const shilas = shilasFor(bags);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return c.json({ error: 'اختار يوم صحيح' }, 400);

  const today = cairoToday();
  if (date < today) return c.json({ error: 'اليوم اللي اختارته عدّى، اختار يوم تاني' }, 400);

  const account = await sessionUser(c);
  const now = new Date().toISOString();
  const pickup: Pickup = {
    id: newId(),
    userId: account?.id,
    name,
    phone,
    area,
    address,
    landmark: landmark || undefined,
    date,
    slot,
    bags,
    shilas,
    notes: notes || undefined,
    price: shilas * MONEY.customerPerShila,
    collectorShare: shilas * MONEY.collectorPerShila,
    appShare: shilas * MONEY.appPerShila,
    status: 'new',
    createdAt: now,
    updatedAt: now,
    history: [{ status: 'new', at: now }],
  };

  await c.env.REQUESTS.put(`pickup:${pickup.id}`, JSON.stringify(pickup));
  const phoneKey = `phone:${phone}`;
  const existing = (await c.env.REQUESTS.get(phoneKey, 'json')) as string[] | null;
  const ids = Array.isArray(existing) ? existing : [];
  ids.unshift(pickup.id);
  await c.env.REQUESTS.put(phoneKey, JSON.stringify(ids.slice(0, 50)));

  return c.json({ pickup: publicPickup(pickup) }, 201);
});

app.get('/pickups', async (c) => {
  const phone = clean(c.req.query('phone'), 15);
  if (!PHONE_RE.test(phone)) return c.json({ error: 'رقم الموبايل مش صح' }, 400);
  const ids = ((await c.env.REQUESTS.get(`phone:${phone}`, 'json')) as string[] | null) || [];
  const pickups = (
    await Promise.all(ids.map((id) => c.env.REQUESTS.get(`pickup:${id}`, 'json')))
  ).filter(Boolean) as Pickup[];
  pickups.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
  return c.json({ pickups: pickups.map(publicPickup) });
});

app.get('/pickups/:id', async (c) => {
  const pickup = (await c.env.REQUESTS.get(`pickup:${c.req.param('id')}`, 'json')) as Pickup | null;
  if (!pickup) return c.json({ error: 'مفيش طلب بالرقم ده' }, 404);
  return c.json({ pickup: publicPickup(pickup) });
});

app.post('/pickups/:id/cancel', async (c) => {
  const body = (await c.req.json().catch(() => ({}))) as Record<string, unknown>;
  const phone = clean(body.phone, 15);
  const key = `pickup:${c.req.param('id')}`;
  const pickup = (await c.env.REQUESTS.get(key, 'json')) as Pickup | null;
  if (!pickup) return c.json({ error: 'مفيش طلب بالرقم ده' }, 404);
  if (pickup.phone !== phone) return c.json({ error: 'الرقم مش مطابق للطلب' }, 403);
  if (pickup.status !== 'new' && pickup.status !== 'accepted') {
    return c.json({ error: 'الطلب وصل مرحلة مش ممكن يتلغي' }, 409);
  }
  const now = new Date().toISOString();
  pickup.status = 'cancelled';
  pickup.updatedAt = now;
  pickup.history.push({ status: 'cancelled', at: now });
  await c.env.REQUESTS.put(key, JSON.stringify(pickup));
  // الإلغاء بيفضّي غرفة الطلب كمان، عشان ميفضلش أثر لطلب ملغي
  if (c.env.ORDER) {
    await c.env.ORDER.get(c.env.ORDER.idFromName(pickup.id))
      .fetch('https://order/release', { method: 'POST' })
      .catch(() => null);
  }
  return c.json({ pickup: publicPickup(pickup) });
});

app.get('/collector', async (c) => {
  const code = clean(c.req.query('code'), 40);
  if (!c.env.COLLECTOR_CODE || code !== c.env.COLLECTOR_CODE) {
    return c.json({ error: 'الكود غلط' }, 401);
  }
  const scope = clean(c.req.query('scope'), 10) || 'today';
  const list = await c.env.REQUESTS.list({ prefix: 'pickup:', limit: 500 });
  const all = (
    await Promise.all(list.keys.map((k) => c.env.REQUESTS.get(k.name, 'json')))
  ).filter(Boolean) as Pickup[];

  const today = cairoToday();
  const filtered = all.filter((p) => {
    if (p.status === 'cancelled') return false;
    if (scope === 'today') return p.date === today;
    if (scope === 'done') return p.status === 'done';
    return p.status !== 'done';
  });

  const order: Record<string, number> = { morning: 0, afternoon: 1, evening: 2 };
  filtered.sort((a, b) => {
    if (a.date !== b.date) return a.date < b.date ? -1 : 1;
    return (order[a.slot] ?? 9) - (order[b.slot] ?? 9);
  });

  return c.json({ pickups: filtered });
});

app.post('/collector/:id/status', async (c) => {
  const body = (await c.req.json().catch(() => ({}))) as Record<string, unknown>;
  const code = clean(body.code, 40);
  if (!c.env.COLLECTOR_CODE || code !== c.env.COLLECTOR_CODE) {
    return c.json({ error: 'الكود غلط' }, 401);
  }
  const next = clean(body.status, 12) as Status;
  const key = `pickup:${c.req.param('id')}`;
  const pickup = (await c.env.REQUESTS.get(key, 'json')) as Pickup | null;
  if (!pickup) return c.json({ error: 'مفيش طلب بالرقم ده' }, 404);

  const allowed: Record<string, Status[]> = {
    new: ['accepted', 'cancelled'],
    accepted: ['onway', 'cancelled'],
    onway: ['done'],
    done: [],
    cancelled: [],
  };
  if (!(allowed[pickup.status] || []).includes(next)) {
    return c.json({ error: 'مش ممكن نغيّر الحالة كده' }, 409);
  }

  const now = new Date().toISOString();
  pickup.status = next;
  pickup.updatedAt = now;
  pickup.history.push({ status: next, at: now });
  await c.env.REQUESTS.put(key, JSON.stringify(pickup));
  // غرفة الطلب في الـ Durable Object مبتنتهيش لوحدها: بنفضيها أول ما الطلب يخلص أو يتلغي
  if ((next === 'done' || next === 'cancelled') && c.env.ORDER) {
    await c.env.ORDER.get(c.env.ORDER.idFromName(pickup.id))
      .fetch('https://order/release', { method: 'POST' })
      .catch(() => null);
  }
  return c.json({ pickup: publicPickup(pickup) });
});

// قبول الطلب: القرار بياخده Durable Object واحد لكل طلب، فمستحيل اتنين مندوبين
// يقبلوا نفس الطلب في نفس اللحظة.
app.post('/pickups/:id/accept', async (c) => {
  const body = (await c.req.json().catch(() => ({}))) as Record<string, unknown>;
  const collector = clean(body.collector, 60) || 'مندوب';
  const key = `pickup:${c.req.param('id')}`;
  const pickup = (await c.env.REQUESTS.get(key, 'json')) as Pickup | null;
  if (!pickup) return c.json({ error: 'مفيش طلب بالرقم ده' }, 404);
  if (!c.env.ORDER) return c.json({ error: 'خدمة قبول الطلبات مش متاحة' }, 503);

  const stub = c.env.ORDER.get(c.env.ORDER.idFromName(pickup.id));
  const res = await stub.fetch('https://order/accept', {
    method: 'POST',
    body: JSON.stringify({ collector }),
  });
  const out = (await res.json()) as { won: boolean; owner: string };
  if (!out.won) return c.json({ won: false, owner: out.owner }, 409);

  const now = new Date().toISOString();
  pickup.status = 'accepted';
  pickup.collector = collector;
  pickup.acceptedAt = now;
  pickup.updatedAt = now;
  pickup.history.push({ status: 'accepted', at: now });
  await c.env.REQUESTS.put(key, JSON.stringify(pickup));
  return c.json({ won: true, pickup: publicPickup(pickup) });
});

// حالة الغرفة: مين ماسك الطلب جوه الـ Durable Object، ومتى. للمراجعة بس.
app.get('/pickups/:id/state', async (c) => {
  const code = clean(c.req.query('code'), 40);
  if (!c.env.COLLECTOR_CODE || code !== c.env.COLLECTOR_CODE) {
    return c.json({ error: 'الكود غلط' }, 401);
  }
  if (!c.env.ORDER) return c.json({ error: 'خدمة قبول الطلبات مش متاحة' }, 503);
  const pickup = (await c.env.REQUESTS.get(
    `pickup:${c.req.param('id')}`,
    'json',
  )) as Pickup | null;
  if (!pickup) return c.json({ error: 'مفيش طلب بالرقم ده' }, 404);

  const stub = c.env.ORDER.get(c.env.ORDER.idFromName(pickup.id));
  const res = await stub.fetch('https://order/state');
  const room = (await res.json().catch(() => ({}))) as {
    owner?: string | null;
    acceptedAt?: string | null;
  };
  return c.json({
    id: pickup.id,
    status: pickup.status,
    collector: pickup.collector ?? null,
    acceptedAt: pickup.acceptedAt ?? null,
    room: { owner: room.owner ?? null, acceptedAt: room.acceptedAt ?? null },
  });
});

// تحرير الطلب: المندوب اللي ساب الشغل بيرجّعه للبول.
// لازم الاتنين مع بعض: الغرفة تتفضى في الـ DO، والطلب يرجع 'new' في KV.
// لو الغرفة اتفضت والطلب فضل 'accepted' من غير صاحب، الطلب بيتعلق ومحدش يقدر يقبله.
app.post('/pickups/:id/release', async (c) => {
  const body = (await c.req.json().catch(() => ({}))) as Record<string, unknown>;
  const code = clean(body.code, 40);
  if (!c.env.COLLECTOR_CODE || code !== c.env.COLLECTOR_CODE) {
    return c.json({ error: 'الكود غلط' }, 401);
  }
  if (!c.env.ORDER) return c.json({ error: 'خدمة قبول الطلبات مش متاحة' }, 503);

  const key = `pickup:${c.req.param('id')}`;
  const pickup = (await c.env.REQUESTS.get(key, 'json')) as Pickup | null;
  if (!pickup) return c.json({ error: 'مفيش طلب بالرقم ده' }, 404);
  if (pickup.status !== 'accepted' && pickup.status !== 'onway') {
    return c.json({ error: 'الطلب مش ماسكه مندوب' }, 409);
  }
  // لو الطالب كتب اسم المندوب، لازم يكون هو اللي ماسك الطلب فعلاً
  const who = clean(body.collector, 60);
  if (who && pickup.collector && who !== pickup.collector) {
    return c.json({ error: 'الطلب ماسكه مندوب تاني' }, 403);
  }

  const stub = c.env.ORDER.get(c.env.ORDER.idFromName(pickup.id));
  const res = await stub.fetch('https://order/release', { method: 'POST' });
  const out = (await res.json().catch(() => ({}))) as { released?: boolean };
  if (!res.ok || !out.released) {
    return c.json({ error: 'مش قدرنا نفضي الغرفة، الطلب زي ما هو' }, 502);
  }

  const now = new Date().toISOString();
  const released = pickup.collector ?? null;
  pickup.status = 'new';
  delete pickup.collector;
  delete pickup.acceptedAt;
  pickup.updatedAt = now;
  pickup.history.push({ status: 'new', at: now });
  await c.env.REQUESTS.put(key, JSON.stringify(pickup));
  return c.json({ pickup: publicPickup(pickup), released });
});

// ============================================================
// الحسابات: إيميل وباسورد، والموبايل هو هوية الطلب.
// كل حاجة في KV: مستخدم، فهرس الإيميل، فهرس الموبايل، وجلسة.
// ============================================================
const SESSION_COOKIE = 'zbalty_session';
const SESSION_DAYS = 30;
const PBKDF2_ITERATIONS = 10000;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function b64(bytes: Uint8Array): string {
  let out = '';
  for (const b of bytes) out += String.fromCharCode(b);
  return btoa(out);
}

function unb64(value: string): Uint8Array {
  const raw = atob(value);
  const out = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
  return out;
}

async function sha256Hex(text: string): Promise<string> {
  const bits = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return Array.from(new Uint8Array(bits))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

async function passwordHash(password: string, saltB64?: string): Promise<{ salt: string; hash: string }> {
  const salt = saltB64 ? unb64(saltB64) : crypto.getRandomValues(new Uint8Array(16));
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, [
    'deriveBits',
  ]);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt, iterations: PBKDF2_ITERATIONS, hash: 'SHA-256' },
    key,
    256,
  );
  return { salt: b64(salt), hash: b64(new Uint8Array(bits)) };
}

function publicUser(user: User) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone || '',
    area: user.area || '',
    address: user.address || '',
    createdAt: user.createdAt,
  };
}

async function sessionUser(c: any): Promise<User | null> {
  const token = getCookie(c, SESSION_COOKIE);
  if (!token) return null;
  const sess = (await c.env.REQUESTS.get(`sess:${token}`, 'json')) as { userId: string } | null;
  if (!sess) return null;
  return ((await c.env.REQUESTS.get(`user:${sess.userId}`, 'json')) as User | null) || null;
}

async function startSession(c: any, userId: string): Promise<void> {
  const token = b64(crypto.getRandomValues(new Uint8Array(24))).replace(/[^A-Za-z0-9]/g, '');
  await c.env.REQUESTS.put(`sess:${token}`, JSON.stringify({ userId }), {
    expirationTtl: SESSION_DAYS * 24 * 60 * 60,
  });
  setCookie(c, SESSION_COOKIE, token, {
    path: '/',
    httpOnly: true,
    sameSite: 'Lax',
    secure: true,
    maxAge: SESSION_DAYS * 24 * 60 * 60,
  });
}

app.post('/auth/signup', async (c) => {
  const body = (await c.req.json().catch(() => ({}))) as Record<string, unknown>;
  const name = clean(body.name, 60);
  const email = clean(body.email, 120).toLowerCase();
  const password = typeof body.password === 'string' ? body.password : '';
  const phone = clean(body.phone, 15);
  const area = clean(body.area, 60);
  const address = clean(body.address, 160);

  if (name.length < 3) return c.json({ error: 'اكتب اسمك بالكامل' }, 400);
  if (!EMAIL_RE.test(email)) return c.json({ error: 'اكتب إيميل صح' }, 400);
  if (password.length < 8) return c.json({ error: 'الباسورد لازم 8 حروف أو أرقام على الأقل' }, 400);
  if (phone && !PHONE_RE.test(phone)) return c.json({ error: 'رقم الموبايل لازم يبقى 11 رقم ويبدأ ب 01' }, 400);

  const emailKey = `useremail:${await sha256Hex(email)}`;
  if (await c.env.REQUESTS.get(emailKey)) return c.json({ error: 'الإيميل ده متسجل قبل كده' }, 409);
  if (phone && (await c.env.REQUESTS.get(`userphone:${phone}`))) {
    return c.json({ error: 'الموبايل ده متسجل قبل كده' }, 409);
  }

  const { salt, hash } = await passwordHash(password);
  const user: User = {
    id: newId(),
    name,
    email,
    phone: phone || undefined,
    area: area || undefined,
    address: address || undefined,
    salt,
    hash,
    createdAt: new Date().toISOString(),
  };
  await c.env.REQUESTS.put(`user:${user.id}`, JSON.stringify(user));
  await c.env.REQUESTS.put(emailKey, user.id);
  if (phone) await c.env.REQUESTS.put(`userphone:${phone}`, user.id);
  await startSession(c, user.id);
  return c.json({ user: publicUser(user) });
});

app.post('/auth/login', async (c) => {
  const body = (await c.req.json().catch(() => ({}))) as Record<string, unknown>;
  const email = clean(body.email, 120).toLowerCase();
  const password = typeof body.password === 'string' ? body.password : '';
  if (!EMAIL_RE.test(email) || !password) return c.json({ error: 'الإيميل والباسورد مطلوبين' }, 400);

  const userId = await c.env.REQUESTS.get(`useremail:${await sha256Hex(email)}`);
  if (!userId) return c.json({ error: 'الإيميل أو الباسورد مش صح' }, 401);
  const user = (await c.env.REQUESTS.get(`user:${userId}`, 'json')) as User | null;
  if (!user) return c.json({ error: 'الإيميل أو الباسورد مش صح' }, 401);

  const { hash } = await passwordHash(password, user.salt);
  if (hash !== user.hash) return c.json({ error: 'الإيميل أو الباسورد مش صح' }, 401);

  await startSession(c, user.id);
  return c.json({ user: publicUser(user) });
});

app.post('/auth/logout', async (c) => {
  const token = getCookie(c, SESSION_COOKIE);
  if (token) await c.env.REQUESTS.delete(`sess:${token}`);
  deleteCookie(c, SESSION_COOKIE, { path: '/' });
  return c.json({ ok: true });
});

app.get('/auth/me', async (c) => {
  const user = await sessionUser(c);
  return c.json({ user: user ? publicUser(user) : null });
});

app.patch('/auth/me', async (c) => {
  const user = await sessionUser(c);
  if (!user) return c.json({ error: 'لازم تدخل الأول' }, 401);
  const body = (await c.req.json().catch(() => ({}))) as Record<string, unknown>;
  const name = clean(body.name, 60) || user.name;
  const phone = clean(body.phone, 15) || user.phone || '';
  const area = clean(body.area, 60) || user.area || '';
  const address = clean(body.address, 160) || user.address || '';
  if (phone && !PHONE_RE.test(phone)) return c.json({ error: 'رقم الموبايل مش صح' }, 400);
  if (phone && phone !== user.phone) {
    const taken = await c.env.REQUESTS.get(`userphone:${phone}`);
    if (taken && taken !== user.id) return c.json({ error: 'الموبايل ده متسجل قبل كده' }, 409);
    if (user.phone) await c.env.REQUESTS.delete(`userphone:${user.phone}`);
    await c.env.REQUESTS.put(`userphone:${phone}`, user.id);
  }
  const next: User = { ...user, name, phone: phone || undefined, area: area || undefined, address: address || undefined };
  await c.env.REQUESTS.put(`user:${user.id}`, JSON.stringify(next));
  return c.json({ user: publicUser(next) });
});

// تسجيل جوجل: توكن من المتصفح (Google Identity Services)، بنتحقق من توقيعه
// بمفاتيح جوجل العامة، وبعدها بنعمل الجلسة زي تسجيل الإيميل بالظبط. مفيش سر.
app.post('/auth/google', async (c) => {
  const body = (await c.req.json().catch(() => ({}))) as Record<string, unknown>;

  let payload;
  try {
    payload = await verifyGoogleIdToken(body.credential, GOOGLE_CLIENT_ID, {
      origin: new URL(c.req.url).origin,
    });
  } catch {
    return c.json({ error: 'تسجيل جوجل مش نافع، جرب تاني' }, 401);
  }

  const sub = payload.sub;
  const email = payload.email.trim().toLowerCase();
  if (!EMAIL_RE.test(email)) return c.json({ error: 'تسجيل جوجل مش نافع، جرب تاني' }, 401);
  const emailKey = `useremail:${await sha256Hex(email)}`;

  let user: User | null = null;
  const bySub = await c.env.REQUESTS.get(`usersub:${sub}`);
  if (bySub) user = (await c.env.REQUESTS.get(`user:${bySub}`, 'json')) as User | null;

  if (!user) {
    // نفس الشخص سجل قبل كده بالإيميل: بنربط حساب جوجل بالحساب اللي موجود
    const byEmail = await c.env.REQUESTS.get(emailKey);
    if (byEmail) {
      const existing = (await c.env.REQUESTS.get(`user:${byEmail}`, 'json')) as User | null;
      if (existing) {
        user = { ...existing, googleSub: sub };
        await c.env.REQUESTS.put(`user:${user.id}`, JSON.stringify(user));
        await c.env.REQUESTS.put(`usersub:${sub}`, user.id);
      }
    }
  }

  if (!user) {
    const fallbackName = email.split('@')[0].slice(0, 60) || 'صاحب حساب';
    const name = clean(payload.name, 60) || fallbackName;
    user = {
      id: crypto.randomUUID(),
      name,
      email,
      salt: '',
      hash: '',
      createdAt: new Date().toISOString(),
      googleSub: sub,
    };
    await c.env.REQUESTS.put(`user:${user.id}`, JSON.stringify(user));
    await c.env.REQUESTS.put(emailKey, user.id);
    await c.env.REQUESTS.put(`usersub:${sub}`, user.id);
  }

  await startSession(c, user.id);
  return c.json({ user: publicUser(user) });
});

app.notFound((c) => c.json({ error: 'مفيش الطريق ده' }, 404));

export const onRequest = (context: any) => app.fetch(context.request, context.env);
