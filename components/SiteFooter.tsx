import Link from 'next/link';
import { BRAND, SUPPORT_EMAIL } from '@/lib/config';

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="mx-auto flex max-w-[34rem] flex-col gap-2 px-4 py-6">
        <nav className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[13px] font-semibold">
          <Link href="/privacy/" className="footer-link">
            سياسة الخصوصية
          </Link>
          <Link href="/terms/" className="footer-link">
            الشروط
          </Link>
          <a href={`mailto:${SUPPORT_EMAIL}`} className="footer-link" dir="ltr">
            {SUPPORT_EMAIL}
          </a>
        </nav>
        <p className="tiny">
          {BRAND} — شيلة الزبالة من على باب البيت، والدفع كاش للمندوب.
        </p>
      </div>
    </footer>
  );
}
