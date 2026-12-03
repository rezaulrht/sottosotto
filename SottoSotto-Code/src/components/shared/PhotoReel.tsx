'use client';

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import styles from './PhotoReel.module.css';

interface Props {
  /** One rendered photo per slide (server-rendered VenuePhoto elements). */
  slides: ReactNode[];
  label: string;
  /**
   * Move on by itself, each photo staying this many milliseconds (the Venue page's Our
   * Restaurant, D124, D125). Waits while the visitor moves it themselves (swipe, arrows,
   * sideways scroll, keyboard), off screen and in a background tab, but not for a pointer
   * merely resting on it; off under reduced motion; a button stops and restarts it.
   */
  autoplay?: number;
}

/** After the visitor moves the reel themselves, wait this long before moving on again. */
const RESUME_AFTER = 8000;

const pad = (n: number) => String(n).padStart(2, '0');

/**
 * Venue photos as a reel you move through (Home D121, Venue D124). On laptops: one large
 * photo at a time with the next one waiting at the edge, gold arrows, a counter and a
 * hairline that fills as you go; trackpad swipes and the keyboard move it too. On phones:
 * the swipe row the client liked. A plain scrollable row without JS; smooth movement is
 * dropped under reduced motion.
 */
export function PhotoReel({ slides, label, autoplay }: Props) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [stopped, setStopped] = useState(false);
  const [reduced, setReduced] = useState(false);
  const hold = useRef({ focus: false, offscreen: true, until: 0 });
  // When the current photo arrived: each one stays the full interval from then.
  const arrived = useRef(0);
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

  const go = useCallback(
    (index: number) => {
      const track = trackRef.current;
      const el = slideEls()[Math.max(0, Math.min(count - 1, index))];
      if (!track || !el) return;
      const start = parseFloat(getComputedStyle(track).scrollPaddingInlineStart) || 0;
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      track.scrollTo({ left: el.offsetLeft - start, behavior: reduce ? 'instant' : 'smooth' });
    },
    [count],
  );

  // A move the visitor made (arrow, swipe, wheel, key) holds the auto-advance for a while.
  const touched = () => {
    hold.current.until = Date.now() + RESUME_AFTER;
  };

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReduced(query.matches);
    sync();
    query.addEventListener('change', sync);
    return () => query.removeEventListener('change', sync);
  }, []);

  const playing = Boolean(autoplay) && !stopped && !reduced;

  useEffect(() => {
    arrived.current = Date.now();
  }, [active]);

  useEffect(() => {
    const track = trackRef.current;
    if (!playing || !autoplay || !track) return;
    const h = hold.current;
    const io = new IntersectionObserver(([entry]) => {
      h.offscreen = !entry?.isIntersecting;
    });
    io.observe(track);
    // Keyboard focus holds it (someone is reading or stepping through); a click on an
    // arrow does not leave it stopped.
    const focusIn = (e: FocusEvent) => {
      h.focus = e.target instanceof Element && e.target.matches(':focus-visible');
    };
    const focusOut = () => (h.focus = false);
    const user = () => {
      h.until = Date.now() + RESUME_AFTER;
    };
    // Only a sideways scroll moves the reel; scrolling the page past it must not hold it.
    const wheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) user();
    };
    const root = track.parentElement!;
    root.addEventListener('focusin', focusIn);
    root.addEventListener('focusout', focusOut);
    track.addEventListener('pointerdown', user);
    track.addEventListener('touchstart', user, { passive: true });
    track.addEventListener('wheel', wheel, { passive: true });
    track.addEventListener('keydown', user);
    arrived.current = Date.now();
    const timer = window.setInterval(() => {
      const now = Date.now();
      if (h.focus || h.offscreen || document.hidden || now < h.until) {
        // Held: once it lets go, the photo on show gets its full time again.
        arrived.current = now;
        return;
      }
      if (now - arrived.current < autoplay) return;
      arrived.current = now;
      const current = slideEls().findIndex((el) => el.hasAttribute('data-active'));
      go(current >= count - 1 ? 0 : current + 1);
    }, 200);
    return () => {
      window.clearInterval(timer);
      io.disconnect();
      root.removeEventListener('focusin', focusIn);
      root.removeEventListener('focusout', focusOut);
      track.removeEventListener('pointerdown', user);
      track.removeEventListener('touchstart', user);
      track.removeEventListener('wheel', wheel);
      track.removeEventListener('keydown', user);
    };
  }, [playing, autoplay, count, go]);

  return (
    <div className={styles.reel} data-autoplay={playing ? '' : undefined}>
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
          {autoplay && !reduced ? (
            <button
              type="button"
              className={`${styles.arrow} ${styles.toggle}`}
              onClick={() => setStopped((s) => !s)}
              aria-label={stopped ? 'Play the photos' : 'Pause the photos'}
              aria-pressed={stopped}
            >
              <span aria-hidden="true">{stopped ? '▶' : '❚❚'}</span>
            </button>
          ) : null}
          <button
            type="button"
            className={styles.arrow}
            onClick={() => {
              touched();
              go(active - 1);
            }}
            disabled={active === 0}
            aria-label="Previous photo"
          >
            <span aria-hidden="true">←</span>
          </button>
          <button
            type="button"
            className={styles.arrow}
            onClick={() => {
              touched();
              go(active + 1);
            }}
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
