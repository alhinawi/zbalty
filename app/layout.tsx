import type { Metadata, Viewport } from 'next';
import './globals.css';
import { AppHeader } from '@/components/AppHeader';
import { ChromeGate } from '@/components/ChromeGate';
import { ServiceWorker } from '@/components/ServiceWorker';
import { BRAND } from '@/lib/config';

export const metadata: Metadata = {
  metadataBase: new URL('https://zbalty.pages.dev'),
  title: `${BRAND} — شيلة زبالة من البيت`,
  description:
    'تطلب شيلة، حد ييجي ياخد زبالة بيتك من على الباب. الشيلة بـ 12 جنيه لحد 4 أكياس.',
  manifest: '/manifest.webmanifest',
  applicationName: BRAND,
  appleWebApp: { capable: true, title: BRAND, statusBarStyle: 'default' },
  icons: { icon: '/icon-192.png', apple: '/apple-touch-icon.png' },
  openGraph: {
    type: 'website',
    locale: 'ar_EG',
    siteName: BRAND,
    title: `${BRAND} — شيلة زبالة من البيت`,
    description: 'زبالة بيتك تطلع من عندك. الشيلة 12 جنيه.',
    images: [{ url: '/img/og.jpg', width: 1200, height: 630, alt: BRAND }],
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
