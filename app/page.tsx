import Link from 'next/link';
import { CalendarCheck, HandCoins, MapPin, Phone, ShieldCheck, Trash2, Truck } from 'lucide-react';
import { BRAND, DOMAIN, MONEY, TAGLINE } from '@/lib/config';
import { num } from '@/lib/format';
import { HeroCarousel } from '@/components/HeroCarousel';

const STEPS = [
  {
    icon: Phone,
    title: 'قول عنوانك وميعادك',
    body: 'اكتب مكان البيت والوقت اللي تحب نيجي فيه.',
  },
  {
    icon: CalendarCheck,
    title: 'بنأكدلك الطلب',
    body: 'بيوصلنا طلبك على طول، وتقدر تتابع حالته من صفحة الطلب.',
  },
  {
    icon: Truck,
    title: 'المندوب ييجي ياخدها',
    body: `ييجي في الميعاد، ياخد الأكياس من على الباب، وتدفع ${num(MONEY.customerPerShila)} جنيه كاش عن الشيلة.`,
  },
];

export default function HomePage() {
  return (
    <main className="page stack">
      <div className="rise">
        <HeroCarousel />
      </div>

      <section className="card stack rise-2">
        <div className="row justify-between">
          <h2 className="h2">السعر واضح من الأول</h2>
          <span className="price text-[22px]">{num(MONEY.customerPerShila)} جنيه</span>
        </div>
        <ul className="stack !gap-2">
          <li className="row meta">
            <ShieldCheck size={16} className="shrink-0 text-[color:var(--brand)]" />
            الشيلة الواحدة بتاخد لحد {num(MONEY.bagsPerShila)} أكياس
          </li>
          <li className="row meta">
            <ShieldCheck size={16} className="shrink-0 text-[color:var(--brand)]" />
            {num(MONEY.collectorPerShila)} جنيه للمندوب و{num(MONEY.appPerShila)} جنيه رسوم الخدمة عن كل شيلة
          </li>
          <li className="row meta">
            <HandCoins size={16} className="shrink-0 text-[color:var(--brand)]" />
            الدفع كاش للمندوب وقت الشيلة، من غير اشتراك ولا التزام
          </li>
        </ul>
        <Link href="/request/" className="btn btn-primary btn-block">
          <Trash2 size={18} strokeWidth={2} />
          اطلب شيلة
        </Link>
      </section>

      <section className="stack rise-3">
        <h2 className="h2">بتشتغل إزاي</h2>
        {STEPS.map((step, i) => {
          const Icon = step.icon;
          return (
            <div key={step.title} className="card row items-start gap-3">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[color:var(--brand-soft)] text-[color:var(--brand-dark)]">
                <Icon size={17} strokeWidth={2} />
              </span>
              <div>
                <p className="h3">
                  {num(i + 1)}. {step.title}
                </p>
                <p className="meta">{step.body}</p>
              </div>
            </div>
          );
        })}
      </section>

      <section className="card stack">
        <h2 className="h2">إيه اللي بناخده</h2>
        <p className="body">زبالة البيت العادية في أكياس مقفولة، وحاجات البيت اللي بتتخلص كل يوم.</p>
        <div className="divider" />
        <h3 className="h3">إيه اللي مش بناخده</h3>
        <p className="meta">
          مخلفات البناء والرتش، والأدوات الحادة السايبة من غير غلاف، والمخلفات الطبية.
        </p>
      </section>

      <section className="card-quiet stack">
        <div className="row">
          <MapPin size={17} className="text-[color:var(--brand)]" />
          <h2 className="h3">بنشتغل فين</h2>
        </div>
        <p className="meta">
          الخدمة شغالة في القرية والمناطق اللي حواليها. لو منطقتك مش موجودة، اكتبها في الملاحظات
          وهنقولك نوصلها ولا لأ.
        </p>
      </section>

      <Link href="/request/" className="btn btn-primary btn-block">
        اطلب شيلة بـ {num(MONEY.customerPerShila)} جنيه
      </Link>

      <a
        className="btn btn-outline btn-block"
        href={`https://wa.me/?text=${encodeURIComponent(`${TAGLINE} — ${BRAND}\nاطلب شيلة زبالة من البيت بـ ${MONEY.customerPerShila} جنيه\nhttps://${DOMAIN}/`)}`}
        target="_blank"
        rel="noreferrer"
      >
        قول لجارك على واتساب
      </a>
    </main>
  );
}
