import type { Metadata, Viewport } from 'next';
import './globals.css';
import { AppHeader } from '@/components/AppHeader';
import { ChromeGate } from '@/components/ChromeGate';
import { ServiceWorker } from '@/components/ServiceWorker';
import { BRAND, MONEY, TAGLINE } from '@/lib/config';

export const metadata: Metadata = {
  metadataBase: new URL('https://zbalty.pages.dev'),
  title: `${BRAND} — ${TAGLINE}`,
  description: `${TAGLINE}. الشيلة بـ ${MONEY.customerPerShila} جنيه لحد ${MONEY.bagsPerShila} أكياس، والمندوب ييجي ياخدها من على الباب.`,
  manifest: '/manifest.webmanifest',
  applicationName: BRAND,
  appleWebApp: { capable: true, title: BRAND, statusBarStyle: 'default' },
  icons: { icon: '/icon-192.png', apple: '/apple-touch-icon.png' },
  openGraph: {
    type: 'website',
    locale: 'ar_EG',
    siteName: BRAND,
    title: `${BRAND} — ${TAGLINE}`,
    description: `${TAGLINE}. الشيلة ${MONEY.customerPerShila} جنيه.`,
    images: [{ url: '/img/og.jpg', width: 1200, height: 630, alt: `${BRAND} — ${TAGLINE}` }],
  },
  twitter: { card: 'summary_large_image', images: ['/img/og.jpg'] },
};

export const viewport: Viewport = {
  themeColor: '#1a7a4a',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <body>
        <ChromeGate>
          <AppHeader />
        </ChromeGate>
        {children}
        <ServiceWorker />
      </body>
    </html>
  );
}
