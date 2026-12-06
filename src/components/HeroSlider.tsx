'use client';
import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { HeroSlide } from '@/lib/hero';

const INTERVAL = 6000;

export default function HeroSlider({ slides }: { slides: HeroSlide[] }) {
  const n = slides.length;
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(false);
  const touchX = useRef<number | null>(null);

  const go = useCallback((k: number) => setActive(((k % n) + n) % n), [n]);

  // Respect "reduce motion": no autoplay for people who asked for less movement.
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  // Autoplay. Re-armed after every change so a manual click always gets a full interval.
  useEffect(() => {
    if (paused || reduced || n < 2) return;
    const t = setTimeout(() => setActive((x) => (x + 1) % n), INTERVAL);
    return () => clearTimeout(t);
  }, [active, paused, reduced, n]);

  if (!n) return null;

  return (
    <section
      className="relative isolate overflow-hidden bg-brand-950"
      aria-roledescription="carousel"
      aria-label="Featured collections"
      tabIndex={0}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft') go(active - 1);
        if (e.key === 'ArrowRight') go(active + 1);
      }}
      onTouchStart={(e) => { touchX.current = e.touches[0].clientX; }}
      onTouchEnd={(e) => {
        if (touchX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        touchX.current = null;
        if (Math.abs(dx) > 50) go(active + (dx < 0 ? 1 : -1));
      }}
    >
      <div className="relative h-[480px] sm:h-[540px] lg:h-[620px]">
        {slides.map((s, i) => {
          const on = i === active;
          const Heading = i === 0 ? 'h1' : 'h2'; // exactly one <h1> on the page
          return (
            <div
              key={s.title}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${n}`}
              aria-hidden={!on}
              className={cn('absolute inset-0 bg-gradient-to-br from-brand-800 to-brand-950 transition-opacity duration-700 ease-in-out', on ? 'z-10 opacity-100' : 'pointer-events-none z-0 opacity-0')}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={s.image}
                alt={s.alt}
                loading="eager"
                decoding="async"
                onError={(e) => { e.currentTarget.style.display = 'none'; }}
                className={cn('absolute inset-0 h-full w-full object-cover transition-transform ease-out', on ? 'scale-100 duration-[7000ms]' : 'scale-110 duration-0')}
              />
              <div className="absolute inset-0 bg-gradient-to-r from-brand-950/90 via-brand-950/60 to-brand-950/10 sm:via-brand-950/50" />
              <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-brand-950/60 to-transparent" />

              <div className="container-x relative flex h-full items-center">
                <div className={cn('max-w-xl pb-10', on && 'animate-rise')}>
                  <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-[.14em] text-saffron-300 ring-1 ring-white/20 backdrop-blur">
                    <span className="h-1.5 w-1.5 rounded-full bg-saffron-400" /> {s.eyebrow}
                  </p>
                  <Heading className="mt-5 font-display text-4xl font-extrabold leading-[1.05] tracking-tight !text-white sm:text-5xl lg:text-6xl">{s.title}</Heading>
                  <p className="mt-5 max-w-lg text-base text-brand-100 sm:text-lg">{s.text}</p>
                  <div className="mt-8 flex flex-wrap gap-3">
                    <Link href={s.cta.href} tabIndex={on ? 0 : -1} className="btn-accent px-7 py-3">{s.cta.label}</Link>
                    {s.cta2 && (
                      <Link href={s.cta2.href} tabIndex={on ? 0 : -1} className="btn border border-white/40 px-7 py-3 text-white backdrop-blur hover:bg-white/10">{s.cta2.label}</Link>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {n > 1 && (
        <>
          <button onClick={() => go(active - 1)} aria-label="Previous slide" className="absolute left-3 top-1/2 z-20 hidden -translate-y-1/2 rounded-full bg-white/15 p-3 text-white ring-1 ring-white/25 backdrop-blur transition hover:bg-white/30 sm:block lg:left-6">
            <ChevronLeft size={22} />
          </button>
          <button onClick={() => go(active + 1)} aria-label="Next slide" className="absolute right-3 top-1/2 z-20 hidden -translate-y-1/2 rounded-full bg-white/15 p-3 text-white ring-1 ring-white/25 backdrop-blur transition hover:bg-white/30 sm:block lg:right-6">
            <ChevronRight size={22} />
          </button>

          <div className="absolute inset-x-0 bottom-5 z-20 flex justify-center gap-2.5" role="tablist" aria-label="Choose slide">
            {slides.map((s, i) => (
              <button
                key={s.title}
                role="tab"
                aria-selected={i === active}
                aria-label={`Go to slide ${i + 1}`}
                onClick={() => go(i)}
                className="group relative h-2 w-10 overflow-hidden rounded-full bg-white/30"
              >
                <span
                  className={cn('absolute inset-y-0 left-0 rounded-full bg-saffron-400', i === active ? 'w-full' : 'w-0')}
                  style={i === active && !paused && !reduced ? { animation: `hero-progress ${INTERVAL}ms linear` } : undefined}
                />
              </button>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
