import type { MetadataRoute } from 'next';
import { BRAND, MONEY, TAGLINE } from '@/lib/config';

export const dynamic = 'force-static';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${BRAND} — ${TAGLINE}`,
    short_name: BRAND,
    description: `${TAGLINE}. اطلب شيلة زبالة من البيت بـ ${MONEY.customerPerShila} جنيه.`,
    start_url: '/',
    scope: '/',
    display: 'standalone',
    orientation: 'portrait',
    dir: 'rtl',
    lang: 'ar',
    background_color: '#faf6ee',
    theme_color: '#1a7a4a',
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
    shortcuts: [
      { name: 'اطلب شيلة', short_name: 'طلب', url: '/request/' },
      { name: 'طلباتي', short_name: 'طلباتي', url: '/requests/' },
    ],
  };
}
