'use client';

import { useEffect, useRef, useState } from 'react';
import { GOOGLE_CLIENT_ID } from '@/lib/config';

type Props = {
  mode: 'signup' | 'login';
  onCredential: (credential: string) => void;
};

declare global {
  interface Window {
    google?: {
      accounts?: {
        id?: {
          initialize: (config: Record<string, unknown>) => void;
          renderButton: (el: HTMLElement, options: Record<string, unknown>) => void;
        };
      };
    };
  }
}

let scriptPromise: Promise<void> | null = null;

/**
 * تحميل سكربت جوجل مرة واحدة. لو فشل، بيرجع خطأ وبنعرضش أي زرار،
 * عشان ميبقاش فيه زرار جوجل بيتداس عليه ومش بيعمل حاجة.
 */
function loadGoogleScript(): Promise<void> {
  if (typeof window === 'undefined') return Promise.resolve();
  if (window.google?.accounts?.id) return Promise.resolve();
  if (scriptPromise) return scriptPromise;

  scriptPromise = new Promise<void>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>('script[data-google-gsi]');
    if (existing) {
      existing.addEventListener('load', () => resolve());
      existing.addEventListener('error', () => reject(new Error('gsi')));
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.dataset.googleGsi = '1';
    script.onload = () => resolve();
    script.onerror = () => {
      scriptPromise = null;
      reject(new Error('gsi'));
    };
    document.head.appendChild(script);
  });

  return scriptPromise;
}

export function GoogleSignIn({ mode, onCredential }: Props) {
  const slot = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const latest = useRef(onCredential);
  latest.current = onCredential;

  useEffect(() => {
    let cancelled = false;

    loadGoogleScript()
      .then(() => {
        if (cancelled) return;
        const api = window.google?.accounts?.id;
        const el = slot.current;
        if (!api || !el) return;
        try {
          api.initialize({
            client_id: GOOGLE_CLIENT_ID,
            ux_mode: 'popup',
            callback: (response: { credential?: string }) => {
              if (response?.credential) latest.current(response.credential);
            },
          });
          el.innerHTML = '';
          api.renderButton(el, {
            theme: 'outline',
            size: 'large',
            text: mode === 'signup' ? 'signup_with' : 'signin_with',
            locale: 'ar',
            shape: 'pill',
            width: 320,
          });
          // جوجل بترفض ترسم الزرار لو الدومين مش متسجل عندها، ووقتها بتسيب
          // المكان فاضي من غير أي خطأ. بنتأكد إن فيه زرار اترسم فعلاً قبل
          // ما نعرض أي حاجة، عشان ميبقاش فيه زرار ميت.
          const verify = (clear: boolean) => {
            if (cancelled || !slot.current) return;
            const frame = slot.current.querySelector('iframe');
            const box = frame?.getBoundingClientRect();
            const shown = !!box && box.width > 40 && box.height > 20;
            setReady(shown);
            // بعد ما نستنى كفاية وملقيناش زرار، بنشيل المكان الفاضي كمان
            if (!shown && clear) slot.current.innerHTML = '';
          };
          window.setTimeout(() => verify(false), 400);
          window.setTimeout(() => verify(true), 1500);
        } catch {
          setReady(false);
        }
      })
      .catch(() => {
        if (!cancelled) setReady(false);
      });

    return () => {
      cancelled = true;
    };
  }, [mode]);

  return (
    <div className="mt-4 flex flex-col items-center gap-2">
      {ready && (
        <span className="row w-full gap-3">
          <span className="divider flex-1" />
          <span className="tiny">أو</span>
          <span className="divider flex-1" />
        </span>
      )}
      <div ref={slot} className="w-full [&>div]:mx-auto" />
    </div>
  );
}
