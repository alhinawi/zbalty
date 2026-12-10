import type { Metadata } from 'next';
import Link from 'next/link';
import { BRAND, DOMAIN, LEGAL_UPDATED, MONEY, SUPPORT_EMAIL } from '@/lib/config';
import { num } from '@/lib/format';

export const metadata: Metadata = {
  title: `الشروط — ${BRAND}`,
  description: `شروط استخدام ${BRAND}: السعر، والدفع، والمندوب، والإلغاء.`,
  alternates: { canonical: `https://${DOMAIN}/terms/` },
};

export default function TermsPage() {
  return (
    <main className="page stack">
      <div className="flex flex-col gap-1">
        <h1 className="h1">الشروط</h1>
        <p className="tiny">آخر تحديث: {LEGAL_UPDATED}</p>
      </div>

      <p className="body">
        دي شروط استخدام {BRAND} مكتوبة بكلام واضح. لو حاجة مش مفهومة، اسألنا قبل ما تطلب.
      </p>

      <section className="card flex flex-col gap-3">
        <h2 className="h2">الخدمة إيه</h2>
        <p className="meta">
          {BRAND} بتوصلك مندوب يستلم أكياس الزبالة من على باب البيت، في اليوم والفترة اللي تختارها
          وقت الطلب.
        </p>
      </section>

      <section className="card flex flex-col gap-3">
        <h2 className="h2">السعر والدفع</h2>
        <div className="flex flex-col gap-1">
          <h3 className="h3">{num(MONEY.customerPerShila)} جنيه للشيلة</h3>
          <p className="meta">
            الشيلة الواحدة بتاخد لحد {num(MONEY.bagsPerShila)} أكياس. أكتر من كده بتبقى شيلة تانية،
            وأقصى حاجة في الطلب الواحد {num(MONEY.maxBags)} أكياس. السعر اللي بيظهر في صفحة الطلب
            قبل ما تأكد هو اللي بتدفعه.
          </p>
        </div>
        <div className="flex flex-col gap-1">
          <h3 className="h3">الدفع كاش</h3>
          <p className="meta">
            بتدفع كاش للمندوب وقت ما ياخد الأكياس. مفيش دفع أونلاين، ومفيش اشتراك، ومفيش التزام
            شهري.
          </p>
        </div>
      </section>

      <section className="card flex flex-col gap-3">
        <h2 className="h2">المندوب</h2>
        <p className="meta">
          المندوب شخص مستقل بيشتغل معانا، مش موظف عندنا. هو اللي بيستلم الأكياس من الباب، وبياخد
          نصيبه من الشيلة.
        </p>
      </section>

      <section className="card flex flex-col gap-3">
        <h2 className="h2">الإلغاء</h2>
        <p className="meta">
          تقدر تلغي طلبك قبل ما المندوب ييجي، من صفحة الطلب، من غير أي رسوم. ولو المندوب مش قادر
          ييجي في الميعاد، بيعتذر وبنقولك على طول.
        </p>
      </section>

      <section className="card flex flex-col gap-3">
        <h2 className="h2">إيه اللي بناخده وإيه اللي لأ</h2>
        <div className="flex flex-col gap-1">
          <h3 className="h3">بناخد</h3>
          <p className="meta">زبالة البيت العادية في أكياس مقفولة.</p>
        </div>
        <div className="flex flex-col gap-1">
          <h3 className="h3">مش بناخد</h3>
          <p className="meta">
            مخلفات البناء والرتش، والحاجات الحادة السايبة من غير غلاف، والمخلفات الطبية.
          </p>
        </div>
      </section>

      <section className="card flex flex-col gap-3">
        <h2 className="h2">اللي عليك</h2>
        <p className="meta">
          تحط الأكياس مقفولة في المكان اللي كتبته، وتخلي حد موجود يستلم المندوب أو توصل معاه، وتدفع
          كاش في الميعاد.
        </p>
      </section>

      <section className="card flex flex-col gap-3">
        <h2 className="h2">لو حصلت مشكلة</h2>
        <p className="meta">
          بنحاول نوصل في الفترة اللي اخترتها، وممكن يحصل تأخير من زحمة أو مطر أو ظروف برة إيدينا. لو
          اتأخرنا أو حصلت أي مشكلة في الطلب، كلمنا وبنظبطها.
        </p>
      </section>

      <section className="card-quiet flex flex-col gap-2">
        <h2 className="h2">لو الشروط اتغيرت</h2>
        <p className="meta">
          لو حصل تغيير، بنغير تاريخ آخر تحديث اللي فوق. الشروط اللي بتنطبق على طلبك هي اللي كانت
          مكتوبة وقت ما عملت الطلب.
        </p>
      </section>

      <section className="card flex flex-col gap-2">
        <h2 className="h2">تكلم معانا</h2>
        <p className="meta">أي سؤال، ابعت لنا على الإيميل ده:</p>
        <a href={`mailto:${SUPPORT_EMAIL}`} className="footer-link text-[15px] font-semibold" dir="ltr">
          {SUPPORT_EMAIL}
        </a>
        <Link href="/privacy/" className="footer-link text-[13px]">
          سياسة الخصوصية
        </Link>
      </section>
    </main>
  );
}
