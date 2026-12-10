'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ClipboardList, House, Trash2, User } from 'lucide-react';

const TABS = [
  { href: '/', label: 'الرئيسية', icon: House },
  { href: '/request/', label: 'اطلب شيلة', icon: Trash2 },
  { href: '/requests/', label: 'طلباتي', icon: ClipboardList },
  { href: '/account/', label: 'حسابي', icon: User },
];

export function BottomNav() {
  const path = usePathname() || '/';

  return (
    <nav className="bottom-nav md:hidden" aria-label="التنقل الرئيسي">
      <ul className="mx-auto flex max-w-[34rem] items-stretch">
        {TABS.map(({ href, label, icon: Icon }) => {
          const active = href === '/' ? path === '/' : path === href || path.startsWith(href);
          return (
            <li key={href} className="flex-1">
              <Link
                href={href}
                aria-current={active ? 'page' : undefined}
                className={active ? 'tab tab-on' : 'tab'}
              >
                <Icon size={21} strokeWidth={active ? 2.2 : 1.8} />
                <span className="tab-label">{label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
