import { BRAND, MONEY } from '@/lib/config';
import { num } from '@/lib/format';

function Sample({ tone }: { tone: 'green' | 'juice' }) {
  return (
    <div className={tone === 'juice' ? 'theme-juice stack' : 'stack'}>
      <div className="card stack">
        <span className="pill self-start">الشيلة بـ {num(MONEY.customerPerShila)} جنيه</span>
        <h1 className="display">زبالة بيتك تطلع من عندك</h1>
        <p className="body">تطلب شيلة، والمندوب ييجي ياخدها من على الباب في الميعاد اللي تختاره.</p>
        <button type="button" className="btn btn-primary btn-block">اطلب شيلة</button>
        <button type="button" className="btn btn-outline btn-block">شوف طلباتي</button>
      </div>
      <div className="card stack">
        <div className="row justify-between">
          <span className="h3">الإجمالي</span>
          <span className="price text-[22px]">{num(MONEY.customerPerShila)} جنيه</span>
        </div>
        <div className="divider" />
        <div className="field">
          <label className="label" htmlFor={`addr-${tone}`}>الشارع ووصف البيت</label>
          <input id={`addr-${tone}`} className="input" defaultValue="شارع الجمهورية، بيت 24" />
          <span className="hint">هنكلمك عليه لو احتجنا نأكد الحجز.</span>
        </div>
        <div className="row justify-between">
          <span className="meta">حالة الطلب</span>
          <span className="pill">في الطريق</span>
        </div>
      </div>
      <p className="tiny wordmark">{BRAND}</p>
    </div>
  );
}

export default function DesignPage() {
  return (
    <main className="page stack">
      <div>
        <h1 className="h1">المقارنة</h1>
        <p className="meta">نفس المكوّنات، لوحتين. الأول هو اللي اخترناه لـ زبالتي.</p>
      </div>
      <section className="stack">
        <h2 className="h3">١. هوية زبالتي: كريمي وأخضر (المختار)</h2>
        <Sample tone="green" />
      </section>
      <section className="stack">
        <h2 className="h3">٢. Juice بلونه هو: أسود دافي وبرتقالي</h2>
        <Sample tone="juice" />
      </section>
    </main>
  );
}
