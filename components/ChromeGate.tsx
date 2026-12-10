'use client';
import { usePathname } from 'next/navigation';

// The OG card is rendered as a bare 1200x630 frame, so the app chrome must not show there.
export function ChromeGate({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  if (path && path.startsWith('/og')) return null;
  return <>{children}</>;
}
