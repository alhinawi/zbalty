'use client';

import { useEffect, useRef, useState } from 'react';
import { TAGLINE } from '@/lib/config';

type Slide = {
  img: string;
  title: string;
  line: string;
};

const SLIDES: Slide[] = [
  {
    img: '/img/bag.jpg',
    title: TAGLINE,
    line: 'شيلة واحدة، والمندوب ييجي ياخدها من على الباب.',
  },
  {
    img: '/img/cart.jpg',
    title: '12 جنيه للشيلة',
    line: '10 جنيه للمندوب و2 جنيه رسوم الخدمة عن كل شيلة. من غير اشتراك.',
  },
  {
    img: '/img/hands.jpg',
    title: 'بتيجي في نفس اليوم',
    line: 'اختار الصبح أو بعد الضهر أو بالليل.',
  },
];

export function HeroCarousel() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const trackRef = useRef<HTMLDivElement | null>(null);

  // التنقل الهادئ: بيقف أول ما حد يلمس، وبيمشي كل 6.5 ثانية
  useEffect(() => {
    if (paused) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) return;
    const id = window.setInterval(() => {
      setIndex((i) => (i + 1) % SLIDES.length);
    }, 6500);
    return () => window.clearInterval(id);
  }, [paused]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const child = track.children[index] as HTMLElement | undefined;
    if (child) track.scrollTo({ left: child.offsetLeft - track.offsetLeft, behavior: 'smooth' });
  }, [index]);

  return (
    <section
      className="relative"
      aria-roledescription="عرض"
      onPointerDown={() => setPaused(true)}
      onFocusCapture={() => setPaused(true)}
    >
      <div
        ref={trackRef}
        className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto rounded-[10px]"
      >
        {SLIDES.map((s, i) => (
          <div key={s.img} className="relative w-full shrink-0 snap-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={s.img}
              alt=""
              width={1200}
              height={800}
              loading={i === 0 ? 'eager' : 'lazy'}
              className="h-[300px] w-full bg-[#0d140f] object-cover"
            />
            <div className="absolute inset-0 bg-[linear-gradient(to_top,rgba(9,20,14,0.86),rgba(9,20,14,0.28)_58%,rgba(9,20,14,0.06))]" />
            <div className="absolute inset-x-0 bottom-0 p-4">
              <h1 className="text-[26px] font-semibold leading-[1.35] text-[color:var(--color-cream)]">
                {s.title}
              </h1>
              <p className="mt-1 text-[13px] font-medium leading-[1.7] text-[rgba(253,246,238,0.78)]">
                {s.line}
              </p>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-3 flex justify-center gap-1.5">
        {SLIDES.map((s, i) => (
          <button
            key={s.img}
            type="button"
            aria-label={`الشريحة ${i + 1}`}
            aria-current={i === index}
            onClick={() => {
              setPaused(true);
              setIndex(i);
            }}
            className={
              i === index
                ? 'h-1.5 w-6 rounded-full bg-[color:var(--brand)]'
                : 'h-1.5 w-1.5 rounded-full bg-[rgba(15,27,20,0.18)]'
            }
          />
        ))}
      </div>
    </section>
  );
}
