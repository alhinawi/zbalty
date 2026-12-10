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

// بنرسم الزرار مرة واحدة لما الـ API يبقى موجود، وبعدها بنراقب بس.
// جوجل بتحط الإطار الأول بعرض صفر وبتظبط مقاسه بعد شوية، فالتكرار السريع
// على renderButton بيلخبط المقاس ده. عشان كده: رسمة واحدة، ومراقبة،
// ومحاولة تانية واحدة بس محروسة بعد حوالي ثانيتين لو مفيش زرار حقيقي،
// وبنسيب المكان لحد ٨ ثواني لأن جوجل ساعات بتأخر مقاس الزرار لثواني.
const POLL_MS = 250;
const RETRY_AFTER_MS = 1800;
const GIVE_UP_AFTER_MS = 8000;
const SWAP_GIVE_UP_MS = 2500;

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

/** الزرار الحقيقي: إطار جوجل اللي ليه عرض فعلي. عرض صفر = لسه مش مرسوم */
function realFrame(el: Element | null): HTMLIFrameElement | null {
  const frame = el?.querySelector('iframe');
  if (!frame) return null;
  const box = frame.getBoundingClientRect();
  return box.width > 40 && box.height > 20 ? frame : null;
}

export function GoogleSignIn({ mode, onCredential }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const latest = useRef(onCredential);
  latest.current = onCredential;

  const initialized = useRef(false);
  const drawnMode = useRef<Mode | null>(null);

  useEffect(() => {
    let cancelled = false;
    const startedAt = Date.now();
    let retried = false;
    let swapTried = false;
    let swapStartedAt = 0;
    let timer: number | undefined;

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

    // كل رسمة بتاخد طفل خاص بيها، ومبنمسحش أي طفل فيه زرار حقيقي أبداً
    const renderChild = (target: Mode) => {
      const el = host.current;
      const api = window.google?.accounts?.id;
      if (!el || !api) return null;
      const child = document.createElement('div');
      child.className = 'w-full';
      child.dataset.mode = target;
      el.appendChild(child);
      try {
        if (!initialized.current) initialize();
        api.renderButton(child, optionsFor(target));
      } catch {
        child.remove();
        return null;
      }
      return child;
    };

    // بعد ما الزرار الجديد يترسم: بنسيب واحد بس، عشان ميبقاش فيه زرارين
    const keepOnly = (keep: Element | null) => {
      const el = host.current;
      if (!el) return;
      [...el.children].forEach((child) => {
        if (child !== keep) child.remove();
      });
    };

    const dropNonReal = (keep: Element | null) => {
      const el = host.current;
      if (!el) return;
      [...el.children].forEach((child) => {
        if (child !== keep && !realFrame(child)) child.remove();
      });
    };

    const tick = () => {
      if (cancelled) return;
      const el = host.current;
      if (!el) return;

      const reals = [...el.children].filter((child) => realFrame(child)) as HTMLElement[];
      const candidate = [...el.children].find((child) => !realFrame(child)) as HTMLElement | undefined;
      const currentReal = reals.find((child) => (child.dataset.mode as Mode) === mode);

      if (currentReal) {
        // زرار الوضع الحالي مرسوم: مفيش أي رسم تاني، وبنشيل أي حاجة زيادة
        setReady(true);
        drawnMode.current = mode;
        keepOnly(currentReal);
        return;
      }

      if (reals.length) {
        // فيه زرار حقيقي لوضع تاني: بيفضل ظاهر، وبنرسم الجديد جنبه
        setReady(true);
        drawnMode.current = (reals[0].dataset.mode as Mode) || drawnMode.current;
        if (!candidate) {
          if (!swapTried) {
            swapTried = true;
            swapStartedAt = Date.now();
            renderChild(mode);
          }
          return;
        }
        if (Date.now() - swapStartedAt > SWAP_GIVE_UP_MS) {
          // الجديد مرسش: بنشيله ونسيب القديم شغال
          dropNonReal(reals[0]);
        }
        return;
      }

      // مفيش زرار حقيقي خالص
      setReady(false);
      drawnMode.current = null;

      if (!candidate) {
        // أول رسمة، أو المحاولة الواحدة المحروسة
        if (startedAt === 0 || Date.now() - startedAt < RETRY_AFTER_MS) {
          if (!el.hasAttribute('data-rendered')) {
            el.setAttribute('data-rendered', '1');
            renderChild(mode);
          }
          return;
        }
        if (!retried) {
          retried = true;
          renderChild(mode);
        }
        return;
      }

      if (!retried && Date.now() - startedAt > RETRY_AFTER_MS) {
        retried = true;
        renderChild(mode);
        return;
      }

      if (Date.now() - startedAt > GIVE_UP_AFTER_MS) {
        // بعد ٨ ثواني من غير أي زرار حقيقي: بنشيل المكان الفاضي،
        // والخط الفاصل بيختفي معاه، وبنسيب المراقبة
        dropNonReal(null);
        el.removeAttribute('data-rendered');
        if (timer) window.clearInterval(timer);
      }
    };

    loadGoogleScript()
      .then(() => {
        if (cancelled) return;
        tick();
        timer = window.setInterval(tick, POLL_MS);
      })
      .catch(() => {
        if (!cancelled) setReady(false);
      });

    return () => {
      cancelled = true;
      if (timer) window.clearInterval(timer);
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
      <div ref={host} data-gsi="once" className="w-full [&>div]:mx-auto" />
    </div>
  );
}
