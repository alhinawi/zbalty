import { BRAND, MONEY } from '@/lib/config';
import { num } from '@/lib/format';

export default function OgPage() {
  return (
    <div className="fixed left-0 top-0 h-[630px] w-[1200px] overflow-hidden">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/img/cart.jpg" alt="" className="absolute inset-0 h-full w-full object-cover" />
      <div className="absolute inset-0 bg-[linear-gradient(to_left,rgba(9,20,14,0.92),rgba(9,20,14,0.55)_60%,rgba(9,20,14,0.15))]" />
      <div className="absolute inset-y-0 right-0 flex w-[620px] flex-col justify-center gap-6 p-16">
        <span className="wordmark text-[64px] leading-none text-[color:var(--color-cream)]">{BRAND}</span>
        <p className="text-[40px] font-semibold leading-[1.3] text-[color:var(--color-cream)]">
          زبالة بيتك تطلع من عندك
        </p>
        <p className="text-[64px] font-semibold leading-none text-[#7BD9A4]">
          {num(MONEY.customerPerShila)} جنيه
        </p>
      </div>
    </div>
  );
}
