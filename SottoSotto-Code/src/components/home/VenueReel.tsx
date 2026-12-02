'use client';

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import styles from './VenueReel.module.css';

interface Props {
  /** One rendered photo per slide (server-rendered VenuePhoto elements). */
  slides: ReactNode[];
  label: string;
}

const pad = (n: number) => String(n).padStart(2, '0');

/**
 * Home's venue photos as a reel you move through (client meeting, 2026-12-01, D121). On
 * laptops: one large photo at a time with the next one waiting at the edge, gold arrows, a
 * counter and a hairline that fills as you go; trackpad swipes and the keyboard move it too.
 * On phones: the same swipe row as before (the client liked it). A plain scrollable row
 * without JS; smooth movement is dropped under reduced motion.
 */
export function VenueReel({ slides, label }: Props) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const count = slides.length;

  const slideEls = () =>
    Array.from(trackRef.current?.querySelectorAll<HTMLElement>('[data-slide]') ?? []);

  const measure = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const start = parseFloat(getComputedStyle(track).scrollPaddingInlineStart) || 0;
    const els = slideEls();
    let best = 0;
    let bestDist = Infinity;
    els.forEach((el, i) => {
      const dist = Math.abs(el.offsetLeft - start - track.scrollLeft);
      if (dist < bestDist) {
        bestDist = dist;
        best = i;
      }
    });
    // At the end of the row the last photo may never reach the start edge.
    if (track.scrollLeft + track.clientWidth >= track.scrollWidth - 2) best = els.length - 1;
    setActive(best);
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
    };
    track.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(frame);
      track.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [measure]);

  const go = (index: number) => {
    const track = trackRef.current;
    const el = slideEls()[Math.max(0, Math.min(count - 1, index))];
    if (!track || !el) return;
    const start = parseFloat(getComputedStyle(track).scrollPaddingInlineStart) || 0;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    track.scrollTo({ left: el.offsetLeft - start, behavior: reduce ? 'instant' : 'smooth' });
  };

  return (
    <div className={styles.reel}>
      <div ref={trackRef} className={styles.track} tabIndex={0} role="region" aria-label={label}>
        {slides.map((slide, i) => (
          <div
            key={i}
            className={styles.slide}
            data-slide=""
            data-active={i === active ? '' : undefined}
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${count}`}
          >
            {slide}
          </div>
        ))}
      </div>
      <div className={`container ${styles.controls}`}>
        <p className={styles.counter} aria-hidden="true">
          <span className={styles.current}>{pad(active + 1)}</span>
          <span className={styles.total}> / {pad(count)}</span>
        </p>
        <span className={styles.progress} aria-hidden="true">
          <span style={{ transform: `scaleX(${(active + 1) / count})` }} />
        </span>
        <div className={styles.arrows}>
          <button
            type="button"
            className={styles.arrow}
            onClick={() => go(active - 1)}
            disabled={active === 0}
            aria-label="Previous photo"
          >
            <span aria-hidden="true">←</span>
          </button>
          <button
            type="button"
            className={styles.arrow}
            onClick={() => go(active + 1)}
            disabled={active === count - 1}
            aria-label="Next photo"
          >
            <span aria-hidden="true">→</span>
          </button>
        </div>
      </div>
    </div>
  );
}
