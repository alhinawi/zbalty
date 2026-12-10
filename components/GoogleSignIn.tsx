'use client';

import { useEffect, useRef, useState } from 'react';
import { GOOGLE_CLIENT_ID } from '@/lib/config';

type Mode = 'signup' | 'login';

type Props = {
  mode: Mode;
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

// بنحاول نرسم الزرار خمس مرات على حوالي ٣ ثواني: جوجل ساعات بتتجاهل
// renderButton لو اتنادى في نفس لحظة تحميل السكربت، وبترسم عادي بعدها.
const RETRY_DELAYS_MS = [0, 250, 600, 1100, 1700, 2400];

let scriptPromise: Promise<void> | null = null;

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

/** الزرار اللي جوجل رسمته فعلاً، مش مجرد عنصر فاضي */
function drawnFrame(el: HTMLElement | null): HTMLIFrameElement | null {
  const frame = el?.querySelector('iframe');
  if (!frame) return null;
  const box = frame.getBoundingClientRect();
  return box.width > 40 && box.height > 20 ? frame : null;
}

export function GoogleSignIn({ mode, onCredential }: Props) {
  const slot = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const latest = useRef(onCredential);
  latest.current = onCredential;

  const drawnMode = useRef<Mode | null>(null);
  const initialized = useRef(false);
  const reinitialized = useRef(false);

  useEffect(() => {
    let cancelled = false;
    const timers: number[] = [];

    const optionsFor = (target: Mode) => ({
      theme: 'outline',
      size: 'large',
      shape: 'pill',
      locale: 'ar',
      width: 320,
      text: target === 'signup' ? 'signup_with' : 'signin_with',
    });

    const initialize = () => {
      const api = window.google?.accounts?.id;
      if (!api) return false;
      api.initialize({
        client_id: GOOGLE_CLIENT_ID,
        ux_mode: 'popup',
        callback: (response: { credential?: string }) => {
          if (response?.credential) latest.current(response.credential);
        },
      });
      initialized.current = true;
      return true;
    };

    const draw = (target: Mode) => {
      const api = window.google?.accounts?.id;
      const el = slot.current;
      if (!api || !el) return;
      try {
        if (!initialized.current) initialize();
        el.innerHTML = '';
        api.renderButton(el, optionsFor(target));
      } catch {
        // بنسيبها للمحاولة اللي بعدها
      }
    };

    const settle = () => {
      if (cancelled) return;
      const el = slot.current;
      if (drawnFrame(el)) {
        drawnMode.current = mode;
        setReady(true);
        return;
      }
      // الزرار اللي كان مرسوم قبل تبديل الوضع: بنرجعه بدل ما نسيب المكان فاضي
      if (drawnMode.current && drawnMode.current !== mode) {
        const previous = drawnMode.current;
        draw(previous);
        timers.push(
          window.setTimeout(() => {
            if (cancelled) return;
            if (drawnFrame(slot.current)) setReady(true);
            else giveUp();
          }, 400),
        );
        return;
      }
      giveUp();
    };

    const giveUp = () => {
      // مفيش زرار خالص بعد كل المحاولات: بنشيل المكان الفاضي، والخط الفاصل بيختفي معاه
      if (cancelled || drawnFrame(slot.current)) return;
      drawnMode.current = null;
      setReady(false);
      if (slot.current) slot.current.innerHTML = '';
    };

    loadGoogleScript().catch(() => {
      // السكربت نفسه مشي: المحاولات هتلاقي الـ API مش موجود وتنضف المكان
    });

    RETRY_DELAYS_MS.forEach((delay, index) => {
      timers.push(
        window.setTimeout(() => {
          if (cancelled) return;
          const el = slot.current;
          if (!el) return;

          if (drawnFrame(el) && drawnMode.current === mode) {
            setReady(true);
            return;
          }

          if (!window.google?.accounts?.id) {
            if (index === RETRY_DELAYS_MS.length - 1) giveUp();
            return;
          }

          // محاولة initialize تانية مرة واحدة بس، لو الأولانية ضاعت
          if (index === 2 && !reinitialized.current) {
            reinitialized.current = true;
            initialized.current = false;
          }

          draw(mode);

          if (index === RETRY_DELAYS_MS.length - 1) {
            timers.push(window.setTimeout(settle, 300));
          }
        }, delay),
      );
    });

    return () => {
      cancelled = true;
      timers.forEach((t) => window.clearTimeout(t));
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
      <div ref={slot} data-gsi="retry" className="w-full [&>div]:mx-auto" />
    </div>
  );
}
