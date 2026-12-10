// ============================================================
// التحقق من الـ ID token اللي جوجل بتديه للمتصفح (Google Identity Services).
// مفيش سر هنا: التوكن موقّع من جوجل، وبنراجع توقيعه بمفاتيح جوجل العامة
// قبل ما نعمل أي جلسة. أي توكن مش متحقق منه = مفيش جلسة.
// ============================================================

export interface GooglePayload {
  iss: string;
  aud: string | string[];
  sub: string;
  email: string;
  email_verified?: boolean;
  name?: string;
  iat: number;
  exp: number;
}

export class GoogleTokenError extends Error {
  reason: string;

  constructor(reason: string) {
    super(reason);
    this.name = 'GoogleTokenError';
    this.reason = reason;
  }
}

const CERTS_URL = 'https://www.googleapis.com/oauth2/v3/certs';
const CERTS_TTL_MS = 60 * 60 * 1000;
const ISSUERS = ['accounts.google.com', 'https://accounts.google.com'];
const CLOCK_SKEW_SECONDS = 300;

type GoogleJwk = JsonWebKey & { kid?: string; alg?: string; use?: string };

type Certs = { keys: GoogleJwk[] };

// نسخة في الذاكرة لكل isolate، وكاش الحافة فوقها لما يكون متاح
let memCerts: { data: Certs; at: number } | null = null;

function b64urlBytes(input: string): ArrayBuffer {
  const b64 = input.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(input.length / 4) * 4, '=');
  const raw = atob(b64);
  const out = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
  return out.buffer;
}

function b64urlJson(input: string): Record<string, unknown> {
  try {
    const text = new TextDecoder().decode(b64urlBytes(input));
    const value = JSON.parse(text);
    if (!value || typeof value !== 'object') throw new Error('not an object');
    return value as Record<string, unknown>;
  } catch {
    throw new GoogleTokenError('bad-encoding');
  }
}

async function loadCerts(origin?: string): Promise<Certs> {
  const now = Date.now();
  if (memCerts && now - memCerts.at < CERTS_TTL_MS) return memCerts.data;

  const cache = (globalThis as { caches?: { default?: Cache } }).caches?.default;
  const cacheKey = origin ? new URL('/__google-certs', origin).toString() : '';
  if (cache && cacheKey) {
    try {
      const hit = await cache.match(cacheKey);
      if (hit) {
        const data = (await hit.json()) as Certs;
        if (Array.isArray(data?.keys) && data.keys.length) {
          memCerts = { data, at: now };
          return data;
        }
      }
    } catch {
      // الكاش مش متاح: بنكمل على الشبكة
    }
  }

  const res = await fetch(CERTS_URL, { headers: { accept: 'application/json' } });
  if (!res.ok) throw new GoogleTokenError('certs-unavailable');
  const data = (await res.json()) as Certs;
  if (!Array.isArray(data?.keys) || data.keys.length === 0) throw new GoogleTokenError('certs-unavailable');

  memCerts = { data, at: now };
  if (cache && cacheKey) {
    try {
      await cache.put(
        cacheKey,
        new Response(JSON.stringify(data), {
          headers: { 'content-type': 'application/json', 'cache-control': 'public, max-age=3600' },
        }),
      );
    } catch {
      // مفيش كاش: الذاكرة كفاية
    }
  }
  return data;
}

async function keyForKid(kid: string, origin?: string): Promise<GoogleJwk> {
  let certs = await loadCerts(origin);
  let jwk = certs.keys.find((k) => k.kid === kid);
  if (!jwk) {
    // يمكن جوجل غيّرت المفاتيح: بنجيبها من جديد مرة واحدة
    memCerts = null;
    certs = await loadCerts(origin);
    jwk = certs.keys.find((k) => k.kid === kid);
  }
  if (!jwk) throw new GoogleTokenError('unknown-kid');
  return jwk;
}

/**
 * بترجع البيانات اللي جوه التوكن لو التوقيع والادعاءات كلها سليمة.
 * أي حاجة غلط بترمي GoogleTokenError، ومفيش جلسة بتتعمل من غيرها.
 */
export async function verifyGoogleIdToken(
  credential: unknown,
  clientId: string,
  opts: { origin?: string; nowMs?: number } = {},
): Promise<GooglePayload> {
  if (typeof credential !== 'string' || credential.length < 20) throw new GoogleTokenError('missing-token');

  const parts = credential.split('.');
  if (parts.length !== 3) throw new GoogleTokenError('bad-format');

  const header = b64urlJson(parts[0]);
  const payload = b64urlJson(parts[1]) as unknown as GooglePayload;

  if (header.alg !== 'RS256') throw new GoogleTokenError('bad-alg');
  const kid = typeof header.kid === 'string' ? header.kid : '';
  if (!kid) throw new GoogleTokenError('no-kid');

  const jwk = await keyForKid(kid, opts.origin);
  const key = await crypto.subtle.importKey(
    'jwk',
    { kty: jwk.kty, n: jwk.n, e: jwk.e, alg: 'RS256', ext: true },
    { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
    false,
    ['verify'],
  );
  const signed = new TextEncoder().encode(`${parts[0]}.${parts[1]}`);
  const ok = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, b64urlBytes(parts[2]), signed);
  if (!ok) throw new GoogleTokenError('bad-signature');

  if (typeof payload.iss !== 'string' || !ISSUERS.includes(payload.iss)) throw new GoogleTokenError('bad-issuer');
  if (typeof payload.aud !== 'string' || payload.aud !== clientId) throw new GoogleTokenError('bad-audience');

  const nowSec = Math.floor((opts.nowMs ?? Date.now()) / 1000);
  if (typeof payload.exp !== 'number' || payload.exp <= nowSec) throw new GoogleTokenError('expired');
  if (typeof payload.iat !== 'number' || payload.iat > nowSec + CLOCK_SKEW_SECONDS) throw new GoogleTokenError('bad-iat');
  if (payload.email_verified !== true) throw new GoogleTokenError('email-not-verified');
  if (typeof payload.sub !== 'string' || !payload.sub) throw new GoogleTokenError('no-sub');
  if (typeof payload.email !== 'string' || !payload.email) throw new GoogleTokenError('no-email');

  return payload;
}
