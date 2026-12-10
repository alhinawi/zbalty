import { Hono } from 'hono';

type Env = {
  REQUESTS: KVNamespace;
  COLLECTOR_CODE?: string;
};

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
  status: Status;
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

  const now = new Date().toISOString();
  const pickup: Pickup = {
    id: newId(),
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

  return c.json({ pickup }, 201);
});

app.get('/pickups', async (c) => {
  const phone = clean(c.req.query('phone'), 15);
  if (!PHONE_RE.test(phone)) return c.json({ error: 'رقم الموبايل مش صح' }, 400);
  const ids = ((await c.env.REQUESTS.get(`phone:${phone}`, 'json')) as string[] | null) || [];
  const pickups = (
    await Promise.all(ids.map((id) => c.env.REQUESTS.get(`pickup:${id}`, 'json')))
  ).filter(Boolean) as Pickup[];
  pickups.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
  return c.json({ pickups });
});

app.get('/pickups/:id', async (c) => {
  const pickup = (await c.env.REQUESTS.get(`pickup:${c.req.param('id')}`, 'json')) as Pickup | null;
  if (!pickup) return c.json({ error: 'مفيش طلب بالرقم ده' }, 404);
  return c.json({ pickup });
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
  return c.json({ pickup });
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
  return c.json({ pickup });
});

app.notFound((c) => c.json({ error: 'مفيش الطريق ده' }, 404));

export const onRequest = (context: any) => app.fetch(context.request, context.env);
