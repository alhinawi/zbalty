'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Loader2, Search } from 'lucide-react';
import { getPickup, listByPhone } from '@/lib/api';
import type { Pickup } from '@/lib/types';
import { savedIds, savedPhone } from '@/lib/storage';
import { StatusBadge } from '@/components/StatusTimeline';
import { dayLabel, num, sacksLabel } from '@/lib/format';
import { SLOTS } from '@/lib/config';

export default function MyRequestsPage() {
  const [pickups, setPickups] = useState<Pickup[]>([]);
  const [loading, setLoading] = useState(true);
  const [phone, setPhone] = useState('');
  const [searching, setSearching] = useState(false);
  const [searched, setSearched] = useState(false);

  useEffect(() => {
    (async () => {
      const ids = savedIds();
      setPhone(savedPhone());
      const results = await Promise.all(
        ids.map((id) => getPickup(id).then((r) => r.pickup).catch(() => null)),
      );
      setPickups(results.filter(Boolean) as Pickup[]);
      setLoading(false);
    })();
  }, []);

  async function searchByPhone(ev: React.FormEvent) {
    ev.preventDefault();
    if (!phone.trim()) return;
    setSearching(true);
    setSearched(true);
    try {
      const res = await listByPhone(phone.trim());
      setPickups(res.pickups);
    } catch {
      setPickups([]);
    } finally {
      setSearching(false);
    }
  }

  return (
    <main className="page stack">
      <div>
        <h1 className="h1">طلباتي</h1>
        <p className="meta">كل الشيلات اللي طلبتها وحالتها.</p>
      </div>

      <form onSubmit={searchByPhone} className="card stack">
        <label className="label" htmlFor="search-phone">دوّر برقم الموبايل</label>
        <div className="row gap-2">
          <input
            id="search-phone"
            className="input"
            value={phone}
            onChange={(e) => setPhone(e.target.value.replace(/[^\d]/g, '').slice(0, 11))}
            placeholder="01xxxxxxxxx"
            inputMode="numeric"
            dir="ltr"
            style={{ textAlign: 'right' }}
          />
          <button type="submit" className="btn btn-primary min-w-12 px-4" disabled={searching} aria-label="ابحث">
            {searching ? <Loader2 size={18} className="animate-spin" /> : <Search size={18} />}
          </button>
        </div>
        <span className="hint">الطلبات اللي اتعملت من الموبايل ده بتظهر لوحدها.</span>
      </form>

      {loading ? (
        <div className="grid place-items-center py-10">
          <Loader2 className="animate-spin text-[color:var(--brand)]" size={24} />
        </div>
      ) : pickups.length === 0 ? (
        <div className="card stack text-center">
          <p className="h3">مفيش طلبات لسه</p>
          <p className="meta">
            {searched ? 'مفيش طلبات بالرقم ده.' : 'أول ما تطلب شيلة هتلاقيها هنا.'}
          </p>
          <Link href="/request/" className="btn btn-primary btn-block">اطلب شيلة</Link>
        </div>
      ) : (
        <div className="stack">
          {pickups.map((p) => {
            const slot = SLOTS.find((s) => s.id === p.slot);
            return (
              <Link key={p.id} href={`/track/?id=${p.id}`} className="card stack no-underline !gap-2">
                <div className="row justify-between">
                  <span className="font-semibold text-[color:var(--brand-dark)]">{dayLabel(p.date)}</span>
                  <StatusBadge status={p.status} />
                </div>
                <p className="text-sm">{p.address}</p>
                <p className="meta">
                  {slot?.label} · {sacksLabel(p.bags)} · {num(p.shilas)} شيلة · <span className="price">{num(p.price)} جنيه</span>
                </p>
                <p className="hint">رقم الطلب {p.id}</p>
              </Link>
            );
          })}
        </div>
      )}
    </main>
  );
}
