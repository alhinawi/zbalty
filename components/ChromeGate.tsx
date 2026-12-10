'use client';
import { usePathname } from 'next/navigation';

// بعض الشاشات بتتعرض لوحدها من غير هيدر أو شريط سفلي:
// /og كارت المشاركة، و/collector شاشة المندوب اللي ليها أزرارها تحت.
const BARE_ROUTES = ['/og', '/collector'];

export function ChromeGate({ children }: { children: React.ReactNode }) {
  const path = usePathname() || '/';
  if (BARE_ROUTES.some((route) => path === route || path.startsWith(`${route}/`))) return null;
  return <>{children}</>;
}
