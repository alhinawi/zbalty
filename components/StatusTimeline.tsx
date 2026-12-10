import { Check, Clock3, PackageCheck, Truck } from 'lucide-react';
import type { Pickup } from '@/lib/types';
import { STATUS_LABELS } from '@/lib/config';

const STEPS: { id: string; label: string; icon: typeof Check }[] = [
  { id: 'new', label: 'وصلنا الطلب', icon: Clock3 },
  { id: 'accepted', label: 'المندوب شافه', icon: Check },
  { id: 'onway', label: 'في الطريق', icon: Truck },
  { id: 'done', label: 'اتشالت', icon: PackageCheck },
];

function stepIndex(status: string): number {
  const i = STEPS.findIndex((s) => s.id === status);
  return i === -1 ? 0 : i;
}

export function StatusTimeline({ pickup }: { pickup: Pickup }) {
  if (pickup.status === 'cancelled') {
    return (
      <div className="card-quiet">
        <span className="pill pill-danger">الطلب ملغي</span>
        <p className="muted mt-2 text-sm">الطلب ده اتلغى. تقدر تعمل طلب جديد في أي وقت.</p>
      </div>
    );
  }

  const current = stepIndex(pickup.status);

  return (
    <ol className="stack !gap-0">
      {STEPS.map((step, i) => {
        const done = i <= current;
        const now = i === current;
        const Icon = step.icon;
        return (
          <li key={step.id} className="flex gap-3">
            <div className="flex flex-col items-center">
              <span
                className={
                  done
                    ? 'grid place-items-center w-8 h-8 rounded-full bg-[color:var(--brand)] text-[color:var(--on-brand)]'
                    : 'grid place-items-center w-8 h-8 rounded-full bg-[#f1f2f4] text-[color:var(--fg-muted)]'
                }
              >
                <Icon size={16} strokeWidth={2.6} />
              </span>
              {i < STEPS.length - 1 && (
                <span className={done ? 'w-0.5 flex-1 min-h-6 bg-[color:var(--brand)]' : 'w-0.5 flex-1 min-h-6 bg-[#e5e7eb]'} />
              )}
            </div>
            <div className="pb-4">
              <p className={now ? 'font-semibold text-[color:var(--brand-dark)]' : 'font-bold'}>
                {step.label}
              </p>
              {now && <p className="hint">{pickup.status === 'done' ? 'شكرًا إنك معانا' : 'دي حالة الطلب دلوقتي'}</p>}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    new: 'pill pill-gold',
    accepted: 'pill',
    onway: 'pill',
    done: 'pill pill-muted',
    cancelled: 'pill pill-danger',
  };
  return <span className={map[status] || 'pill'}>{STATUS_LABELS[status] || status}</span>;
}
