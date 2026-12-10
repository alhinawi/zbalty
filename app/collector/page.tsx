'use client';

import { useCallback, useEffect, useState } from 'react';
import { Loader2, Phone, MapPin, Package, RefreshCw, LogOut } from 'lucide-react';
import { collectorAdvance, collectorList, releasePickup } from '@/lib/api';
import type { Pickup } from '@/lib/types';
import { BRAND, SLOTS } from '@/lib/config';
import { dayLabel, num, sacksLabel, timeAgo } from '@/lib/format';
import { StatusBadge } from '@/components/StatusTimeline';

const TABS = [
  { id: 'today', label: 'النهاردة' },
  { id: 'open', label: 'كل المفتوح' },
  { id: 'done', label: 'خلصت' },
];

const NEXT_LABEL: Record<string, string> = {
  new: 'استلمت الطلب',
  accepted: 'طلعت في الطريق',
  onway: 'اتشالت',
};
const NEXT_STATUS: Record<string, string> = {
  new: 'accepted',
  accepted: 'onway',
  onway: 'done',
};

export default function CollectorPage() {
  const [code, setCode] = useState('');
  const [entered, setEntered] = useState(false);
  const [tab, setTab] = useState('today');
  const [pickups, setPickups] = useState<Pickup[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const saved = sessionStorage.getItem('zbalty:collector') || sessionStorage.getItem('sheelha:collector') || '';
    if (saved) {
      setCode(saved);
      setEntered(true);
    }
  }, []);

  const load = useCallback(
    async (scope: string, withCode: string) => {
      setLoading(true);
      setError('');
      try {
        const res = await collectorList(withCode, scope);
        setPickups(res.pickups);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'مش عارفين نجيب الطلبات');
        setPickups([]);
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  useEffect(() => {
    if (entered && code) load(tab, code);
  }, [entered, code, tab, load]);

  async function advance(p: Pickup) {
    const next = NEXT_STATUS[p.status];
    if (!next) return;
    try {
      const res = await collectorAdvance(code, p.id, next);
      setPickups((list) => list.map((x) => (x.id === res.pickup.id ? res.pickup : x)));
    } catch {
      setError('معرفناش نغيّر الحالة. جرب تاني.');
    }
  }

  // سيب الطلب: بيرجّعه للطابور بدل ما يفضل مع مندوب مش هيروح
  async function release(p: Pickup) {
    if (!window.confirm('تسيب الطلب ده ويرجع للطابور؟')) return;
    try {
      const res = await releasePickup(p.id, code);
      setPickups((list) => list.map((x) => (x.id === res.pickup.id ? res.pickup : x)));
      load(tab, code);
    } catch (e) {
      const msg = e instanceof Error ? e.message : '';
      setError(msg.includes('مفيش الطريق') ? 'السيرفر لسه مش بيقبل سيب الطلب. جرب بعد شوية.' : 'معرفناش نسيب الطلب. جرب تاني.');
    }
  }

  if (!entered) {
    return (
      <main className="page stack pt-8">
        <div className="card stack">
          <h1 className="h1">{BRAND} — للمندوب</h1>
          <p className="meta">ادخل الكود اللي معاك عشان تشوف الطلبات.</p>
          <form
            className="stack"
            onSubmit={(e) => {
              e.preventDefault();
              sessionStorage.setItem('zbalty:collector', code);
              sessionStorage.removeItem('sheelha:collector');
              setEntered(true);
            }}
          >
            <input
              className="input"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="الكود"
              inputMode="numeric"
              autoComplete="off"
            />
            <button type="submit" className="btn btn-primary btn-block" disabled={!code.trim()}>
              دخول
            </button>
          </form>
        </div>
      </main>
    );
  }

  return (
    <main className="page stack">
      <div className="row justify-between">
        <h1 className="h1">طلبات الشيل</h1>
        <div className="row gap-1">
          <button
            type="button"
            onClick={() => load(tab, code)}
            className="btn btn-soft min-h-9 px-3 text-sm"
            aria-label="تحديث"
          >
            <RefreshCw size={16} />
          </button>
          <button
            type="button"
            onClick={() => {
              sessionStorage.removeItem('zbalty:collector');
              setEntered(false);
              setCode('');
            }}
            className="btn btn-soft min-h-9 px-3 text-sm"
            aria-label="خروج"
          >
            <LogOut size={16} />
          </button>
        </div>
      </div>

      <div className="row gap-2">
        {TABS.map((t) => (
          <button
            type="button"
            key={t.id}
            onClick={() => setTab(t.id)}
            className={t.id === tab ? 'btn btn-primary min-h-10 flex-1 px-2 text-sm' : 'btn btn-outline min-h-10 flex-1 px-2 text-sm'}
          >
            {t.label}
          </button>
        ))}
      </div>

      {error && <p className="error-text">{error}</p>}

      {loading ? (
        <div className="grid place-items-center py-10">
          <Loader2 className="animate-spin text-[color:var(--brand)]" size={24} />
        </div>
      ) : pickups.length === 0 ? (
        <div className="card text-center muted">مفيش طلبات في القسم ده دلوقتي.</div>
      ) : (
        <div className="stack">
          {pickups.map((p) => {
            const slot = SLOTS.find((s) => s.id === p.slot);
            return (
              <article key={p.id} className="card stack !gap-2">
                <div className="row justify-between">
                  <span className="font-semibold text-[color:var(--brand-dark)]">{p.name}</span>
                  <StatusBadge status={p.status} />
                </div>
                <div className="row items-start">
                  <MapPin size={16} className="mt-1 shrink-0 text-[color:var(--brand)]" />
                  <p className="text-sm">
                    {p.address}
                    <br />
                    <span className="muted">
                      {p.area}
                      {p.landmark ? ` — ${p.landmark}` : ''}
                    </span>
                  </p>
                </div>
                <div className="row justify-between text-sm">
                  <span>{dayLabel(p.date)}</span>
                  <span>{slot ? `${slot.label} (${slot.hint})` : p.slot}</span>
                </div>
                <div className="row justify-between text-sm">
                  <span className="row gap-1">
                    <Package size={16} className="text-[color:var(--brand)]" />
                    {sacksLabel(p.bags)} · {num(p.shilas)} شيلة
                  </span>
                  <span className="text-left">
                    <span className="price">{num(p.price)} جنيه</span>
                    <span className="muted block text-[0.72rem]">
                      منها {num(p.collectorShare)} ليك و{num(p.appShare)} للتطبيق
                    </span>
                  </span>
                </div>
                {p.notes && <p className="meta">ملاحظات: {p.notes}</p>}
                <p className="hint">وصل {timeAgo(p.createdAt)} · رقم الطلب {p.id}</p>
                <div className="row gap-2">
                  <a href={`tel:${p.phone}`} className="btn btn-outline min-h-10 flex-1 text-sm">
                    <Phone size={16} />
                    اتصل
                  </a>
                  {NEXT_STATUS[p.status] && (
                    <button
                      type="button"
                      onClick={() => advance(p)}
                      className="btn btn-primary min-h-10 flex-1 text-sm"
                    >
                      {NEXT_LABEL[p.status]}
                    </button>
                  )}
                </div>
                {p.status === 'accepted' && (
                  <button
                    type="button"
                    onClick={() => release(p)}
                    className="btn btn-soft min-h-9 w-full text-[13px]"
                  >
                    سيب الطلب
                  </button>
                )}
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
}
