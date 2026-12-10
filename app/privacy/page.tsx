import type { Metadata } from 'next';
import { BRAND, DOMAIN, LEGAL_UPDATED, SUPPORT_EMAIL } from '@/lib/config';

export const metadata: Metadata = {
  title: `سياسة الخصوصية — ${BRAND}`,
  description: `إيه البيانات اللي بناخدها في ${BRAND}، وليه، ومين بيشوفها، وإزاي تطلب حذفها.`,
  alternates: { canonical: `https://${DOMAIN}/privacy/` },
};

export default function PrivacyPage() {
  return (
    <main className="page stack">
      <div className="flex flex-col gap-1">
        <h1 className="h1">سياسة الخصوصية</h1>
        <p className="tiny">آخر تحديث: {LEGAL_UPDATED}</p>
      </div>

      <p className="body">
        الصفحة دي بتقول بصراحة إيه البيانات اللي بناخدها لما تستعمل {BRAND}، وليه بناخدها، ومين
        بيشوفها، وإزاي تطلب مننا نحذفها.
      </p>

      <section className="card flex flex-col gap-3">
        <h2 className="h2">إيه اللي بناخده منك</h2>

        <div className="flex flex-col gap-1">
          <h3 className="h3">بيانات الطلب</h3>
          <p className="meta">
            المنطقة أو القرية، وصف الشارع والبيت ورقم الدور، العلامة المميزة لو كتبتها، اليوم والفترة
            اللي تحب نيجي فيها، عدد أكياس الزبالة، وأي ملاحظات تكتبها.
          </p>
        </div>

        <div className="flex flex-col gap-1">
          <h3 className="h3">رقم الموبايل</h3>
          <p className="meta">
            بناخده عشان المندوب يتصل بيك ويوصلك، وعشان تقدر تتابع طلبك.
          </p>
        </div>

        <div className="flex flex-col gap-1">
          <h3 className="h3">لو عملت حساب</h3>
          <p className="meta">
            الاسم، والإيميل، والباسورد. الباسورد بيتخزن مشفّر، ومحدش يقدر يقراه، ولا إحنا. ولو كتبت
            رقم موبايلك في الحساب بنخزنه كمان.
          </p>
        </div>

        <div className="flex flex-col gap-1">
          <h3 className="h3">لو دخلت بحساب جوجل</h3>
          <p className="meta">
            جوجل بتدينا اسمك وإيميلك ومعرّف الحساب عندها، وبنستخدمهم عشان نعرفك لما ترجع. مش بناخد
            من جوجل أي حاجة تانية.
          </p>
        </div>

        <div className="flex flex-col gap-1">
          <h3 className="h3">سجل طلباتك</h3>
          <p className="meta">
            كل طلب عملته، وحالته، والوقت اللي اتغيرت فيه، عشان تقدر تتابع طلبك وتعرف وصل فين.
          </p>
        </div>
      </section>

      <section className="card flex flex-col gap-3">
        <h2 className="h2">ليه بناخدها</h2>
        <p className="meta">
          عشان المندوب يوصل للبيت في الميعاد اللي اخترته، وعشان نعرف الطلب وصل فين، ونحسب الشيلة
          صح، ونرجعلك لو حصلت مشكلة في الطلب. مش بناخد حاجة عشان نبيعها ولا عشان إعلانات.
        </p>
      </section>

      <section className="card-quiet flex flex-col gap-2">
        <h2 className="h2">المندوب بيشوف إيه عنك</h2>
        <p className="body">
          المندوب اللي رايح يستلم طلبك بيشوف بيانات الطلب ده بس: اسمك، رقم موبايلك، عنوان الطلب،
          الفترة، عدد الأكياس، والملاحظات اللي كتبتها.
        </p>
        <p className="body">
          ومش بيشوف إيميلك، ولا باسوردك، ولا أي حاجة عن حسابك، ولا طلباتك التانية، ولا أرقام حد
          تاني.
        </p>
      </section>

      <section className="card flex flex-col gap-3">
        <h2 className="h2">إيه اللي مش بناخده</h2>
        <div className="flex flex-col gap-1">
          <h3 className="h3">مفيش بيانات دفع</h3>
          <p className="meta">
            الدفع كاش للمندوب وقت الشيلة، فمفيش أي بيانات كارت ولا محفظة بتوصلنا.
          </p>
        </div>
        <div className="flex flex-col gap-1">
          <h3 className="h3">مفيش تتبع موقع</h3>
          <p className="meta">
            الموقع مش بيطلب منك إذن الموقع ومش بيتابع مكانك، العنوان اللي بتكتبه هو اللي بنشتغل
            عليه.
          </p>
        </div>
        <div className="flex flex-col gap-1">
          <h3 className="h3">مفيش إعلانات ولا تتبع من شركات تانية</h3>
          <p className="meta">
            مفيش أدوات تحليل ولا إعلانات ولا بكسل بتاع شبكات تواصل في الموقع.
          </p>
        </div>
      </section>

      <section className="card flex flex-col gap-3">
        <h2 className="h2">حاجات بتتخزن على جهازك</h2>
        <div className="flex flex-col gap-1">
          <h3 className="h3">أرقام طلباتك</h3>
          <p className="meta">
            المتصفح بيسيف أرقام طلباتك على جهازك عشان تقدر تفتحها وتتابعها من غير ما تعمل حساب. لو
            مسحت بيانات المتصفح، الأرقام دي بتتمسح من عندك، والطلبات نفسها بتفضل عندنا.
          </p>
        </div>
        <div className="flex flex-col gap-1">
          <h3 className="h3">كوكي الجلسة</h3>
          <p className="meta">
            لما تدخل بحساب، بنحط كوكي واحد اسمه zbalty_session عشان نعرف إنك مسجل دخول. الكوكي ده
            مش بيستخدم للتتبع، وبيتمسح لما تعمل خروج.
          </p>
        </div>
      </section>

      <section className="card flex flex-col gap-3">
        <h2 className="h2">مين بيشوف البيانات</h2>
        <p className="meta">
          المندوب اللي رايح يستلم الطلب (اللي فوق)، وفريق الخدمة اللي بيرد على الشكاوى، والاستضافة
          اللي الموقع شغال عليها (Cloudflare). ولو دخلت بحساب جوجل، جوجل عارفة إنك سجلت دخول عندنا
          بحسابك. مش بنبيع بياناتك ولا بنشاركها مع حد تاني.
        </p>
      </section>

      <section className="card flex flex-col gap-3">
        <h2 className="h2">إزاي تطلب حذف بياناتك</h2>
        <p className="meta">
          ابعت لنا من الإيميل اللي سجلت بيه، أو اكتب فيه رقم الموبايل اللي طلبت بيه، وقول إنك عايز
          تحذف حسابك وبياناتك.
        </p>
        <a href={`mailto:${SUPPORT_EMAIL}`} className="footer-link text-[15px] font-semibold" dir="ltr">
          {SUPPORT_EMAIL}
        </a>
        <p className="meta">
          بنحذف حسابك وبيانات طلباتك من عندنا، وبنرد عليك نقولك خلصنا. الحاجة الوحيدة اللي بنستناها
          هي طلب لسه شغال: بنستنى يخلص الأول، وبعدها بنحذف.
        </p>
      </section>

      <section className="card flex flex-col gap-3">
        <h2 className="h2">الأمان</h2>
        <p className="meta">
          الموقع شغال على HTTPS، والباسورد بيتخزن مشفّر، والجلسة بتقعد 30 يوم وبعدها بتطلب منك تدخل
          تاني.
        </p>
      </section>

      <section className="card-quiet flex flex-col gap-2">
        <h2 className="h2">لو الصفحة دي اتغيرت</h2>
        <p className="meta">
          لو حصل تغيير في اللي مكتوب هنا، بنغير تاريخ آخر تحديث اللي فوق، وبنكتب التغيير بشكل واضح.
        </p>
      </section>

      <section className="card flex flex-col gap-2">
        <h2 className="h2">تكلم معانا</h2>
        <p className="meta">أي سؤال عن بياناتك أو عن الخدمة، ابعت لنا على الإيميل ده:</p>
        <a href={`mailto:${SUPPORT_EMAIL}`} className="footer-link text-[15px] font-semibold" dir="ltr">
          {SUPPORT_EMAIL}
        </a>
      </section>
    </main>
  );
}
