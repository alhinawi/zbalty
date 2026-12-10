'use client';

import { Suspense, useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { savedPhone } from '@/lib/storage';
import { cancelPickup, getPickup } from '@/lib/api';
import type { Pickup } from '@/lib/types';
import { PickupSummary } from '@/components/PickupSummary';
import { StatusTimeline } from '@/components/StatusTimeline';
import { timeAgo } from '@/lib/format';

function TrackInner() {
  const params = useSearchParams();
  const id = params.get('id') || '';
  const [pickup, setPickup] = useState<Pickup | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);

  const load = useCallback(async () => {
    if (!id) {
      setError('مفيش رقم طلب');
      setLoading(false);
      return;
    }
    try {
      const res = await getPickup(id);
      setPickup(res.pickup);
    } catch {
      setError('مش لاقيين الطلب ده. اتأكد من الرقم أو ابعت الطلب من الأول.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  async function cancel() {
    if (!pickup) return;
    setCancelling(true);
    try {
      const res = await cancelPickup(pickup.id, savedPhone());
      setPickup(res.pickup);
    } catch {
      setError('معرفناش نلغي الطلب. جرب تاني أو كلمنا.');
    } finally {
      setCancelling(false);
    }
  }

  if (loading) {
    return (
      <main className="page grid place-items-center pt-16">
        <Loader2 className="animate-spin text-[color:var(--brand)]" size={26} />
      </main>
    );
  }

  if (error || !pickup) {
    return (
      <main className="page stack pt-8">
        <div className="card stack">
          <p className="h3">{error}</p>
          <Link href="/request/" className="btn btn-primary btn-block">اطلب شيلة</Link>
          <Link href="/" className="btn btn-outline btn-block">الرئيسية</Link>
        </div>
      </main>
    );
  }

  const canCancel = pickup.status === 'new' || pickup.status === 'accepted';

  return (
    <main className="page stack">
      <div>
        <h1 className="h1">طلبك</h1>
        <p className="meta">آخر تحديث: {timeAgo(pickup.updatedAt)}</p>
      </div>

      <PickupSummary pickup={pickup} />

      <section className="card stack">
        <h2 className="font-semibold text-[color:var(--brand-dark)]">حالة الطلب</h2>
        <StatusTimeline pickup={pickup} />
        <button type="button" onClick={load} className="btn btn-outline btn-block">حدّث الحالة</button>
      </section>

      {canCancel && (
        <button type="button" onClick={cancel} className="btn btn-danger btn-block" disabled={cancelling}>
          {cancelling ? 'بنلغي...' : 'إلغاء الطلب'}
        </button>
      )}

      <Link href="/requests/" className="btn btn-outline btn-block">كل طلباتي</Link>
    </main>
  );
}

export default function TrackPage() {
  return (
    <Suspense fallback={<main className="page pt-16 text-center muted">بنحمّل الطلب...</main>}>
      <TrackInner />
    </Suspense>
  );
}
