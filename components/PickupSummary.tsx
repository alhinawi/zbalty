import { CalendarDays, MapPin, Package, Wallet } from 'lucide-react';
import type { Pickup } from '@/lib/types';
import { SLOTS } from '@/lib/config';
import { dayLabel, num, sacksLabel } from '@/lib/format';
import { StatusBadge } from './StatusTimeline';

export function PickupSummary({ pickup }: { pickup: Pickup }) {
  const slot = SLOTS.find((s) => s.id === pickup.slot);
  return (
    <div className="card stack">
      <div className="row justify-between">
        <span className="meta">رقم الطلب</span>
        <span className="font-semibold tracking-wide">{pickup.id}</span>
      </div>
      <div className="divider" />
      <div className="row">
        <CalendarDays size={18} className="text-[color:var(--brand)]" />
        <span className="font-bold">{dayLabel(pickup.date)}</span>
        <span className="muted">·</span>
        <span>{slot ? `${slot.label} (${slot.hint})` : pickup.slot}</span>
      </div>
      <div className="row items-start">
        <MapPin size={18} className="mt-1 text-[color:var(--brand)]" />
        <div>
          <p className="font-bold">{pickup.address}</p>
          <p className="meta">
            {pickup.area}
            {pickup.landmark ? ` — ${pickup.landmark}` : ''}
          </p>
        </div>
      </div>
      <div className="row">
        <Package size={18} className="text-[color:var(--brand)]" />
        <span>
          {sacksLabel(pickup.bags)} · {num(pickup.shilas)} شيلة
        </span>
      </div>
      <div className="row">
        <Wallet size={18} className="text-[color:var(--brand)]" />
        <span className="price">{num(pickup.price)} جنيه</span>
        <span className="meta">كاش للمندوب</span>
      </div>
      {pickup.notes && (
        <>
          <div className="divider" />
          <p className="text-sm">
            <span className="muted">ملاحظات: </span>
            {pickup.notes}
          </p>
        </>
      )}
      <div className="row justify-between pt-1">
        <StatusBadge status={pickup.status} />
      </div>
    </div>
  );
}
