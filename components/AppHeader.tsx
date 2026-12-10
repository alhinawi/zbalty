import Link from 'next/link';
import { Trash2 } from 'lucide-react';
import { BRAND } from '@/lib/config';

export function AppHeader() {
  return (
    <header className="app-header sticky top-0 z-30">
      <div className="mx-auto flex h-14 max-w-[34rem] items-center justify-between px-4">
        <Link href="/" className="row no-underline">
          <span className="grid h-8 w-8 place-items-center rounded-full bg-[color:var(--brand)] text-[color:var(--on-brand)]">
            <Trash2 size={16} strokeWidth={2} />
          </span>
          <span className="wordmark text-[17px]">{BRAND}</span>
        </Link>
        <nav className="row hidden gap-2 md:flex">
          <Link href="/account/" className="btn btn-outline min-h-9 px-4 text-[13px]">
            حسابي
          </Link>
          <Link href="/requests/" className="btn btn-outline min-h-9 px-4 text-[13px]">
            طلباتي
          </Link>
        </nav>
      </div>
    </header>
  );
}
