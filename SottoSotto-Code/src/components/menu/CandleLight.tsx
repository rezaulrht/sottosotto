'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import styles from './CandleLight.module.css';

/*
 * Menu candle (ARCHITECTURE §7.5, D34). DOM + CSS only: the flame and glow move with
 * transform in a rAF loop that stops when they settle; dishes switch `data-lit`, and CSS
 * fades opacity. Three inputs, one state:
 *   pointer  — desktop with a fine pointer: a candle follows the mouse and lights the dish
 *              under it, with a spark once per enter; over a dish the flame burns brighter.
 *              Its light falls on the stone wall behind the menu (a warm pool that follows
 *              the flame, under the page's dimming) and spreads further over a dish
 *   centre   — touch / small screens: the dish crossing the middle of the screen is lit,
 *              with a still pool of light on the wall around the middle of the screen
 *   held     — keyboard focus or an open allergen toggle (data-focus / data-open), every mode
 * Reduced motion: nothing runs and every dish stays lit. Without JS: every dish is lit.
 */

const ITEM = '[data-candle-item]';
const INTERACTIVE = 'a, button, summary, input, select, textarea, [role="tab"]';
const FINE = '(min-width: 1024px) and (pointer: fine)';
const REDUCE = '(prefers-reduced-motion: reduce)';
const EASE = 0.3;
const SPARKS = 6;
/** Keys that scroll or move focus: the candle follows the keyboard instead of the pointer. */
const NAV_KEYS = new Set(['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End', ' ', 'Tab']);

type Mode = 'pointer' | 'centre';

function pointerMode(
  root: HTMLElement,
  flame: HTMLElement,
  spark: HTMLElement,
  pool: HTMLElement,
): () => void {
  let lit: HTMLElement | null = null;
  let tx = 0;
  let ty = 0;
  let x = 0;
  let y = 0;
  let raf = 0;
  let inside = false;
  let scrollQueued = false;
  const dots = Array.from(spark.children) as HTMLElement[];

  const sparkle = () => {
    dots.forEach((dot, i) => {
      const angle = (i / dots.length) * Math.PI * 2 - Math.PI / 2 + (Math.random() - 0.5) * 0.6;
      const dist = 14 + Math.random() * 12;
      dot.animate(
        [
          { transform: 'translate3d(0,0,0) scale(1)', opacity: 1 },
          {
            transform: `translate3d(${Math.cos(angle) * dist}px, ${Math.sin(angle) * dist}px, 0) scale(0.3)`,
            opacity: 0,
          },
        ],
        { duration: 400, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' },
      );
    });
  };

  const light = (el: HTMLElement | null) => {
    if (el === lit) return;
    lit?.removeAttribute('data-lit');
    lit = el;
    flame.toggleAttribute('data-over', !!el); // the candle burns brighter over a dish
    pool.toggleAttribute('data-over', !!el); // and lights more of the wall
    if (el) {
      el.setAttribute('data-lit', '');
      sparkle();
    }
  };

  const tick = () => {
    x += (tx - x) * EASE;
    y += (ty - y) * EASE;
    flame.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    pool.style.transform = flame.style.transform;
    raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.2 ? requestAnimationFrame(tick) : 0;
  };

  const update = (target: Element | null) => {
    const overInteractive = !!target?.closest(INTERACTIVE);
    flame.toggleAttribute('data-hidden', !inside || overInteractive);
    pool.toggleAttribute('data-hidden', !inside); // the light stays on over links
    light(inside ? (target?.closest<HTMLElement>(ITEM) ?? null) : null);
  };

  // Keyboard scrolling (D60): rows without a focusable control would stay dim, so while the
  // keyboard is in use the item crossing the middle of the screen is lit, as on phones.
  // A real pointer movement hands the candle back to the mouse.
  let keyboard: (() => void) | null = null;
  const onKey = (e: KeyboardEvent) => {
    if (keyboard || !NAV_KEYS.has(e.key)) return;
    inside = false;
    update(null);
    keyboard = centreMode(root);
    root.setAttribute('data-candle-input', 'keyboard');
  };
  const endKeyboard = () => {
    keyboard?.();
    keyboard = null;
    root.removeAttribute('data-candle-input');
  };

  const onMove = (e: PointerEvent) => {
    if (e.pointerType === 'touch') return;
    if (keyboard) {
      if (!e.movementX && !e.movementY) return; // scroll under a still mouse, not a move
      endKeyboard();
    }
    tx = e.clientX;
    ty = e.clientY;
    if (!inside) {
      inside = true;
      x = tx;
      y = ty;
    }
    update(e.target as Element);
    if (!raf) raf = requestAnimationFrame(tick);
  };

  const onLeave = () => {
    inside = false;
    update(null);
  };

  // The flame is fixed; when the page scrolls under a still pointer, relight what is now under it.
  const onScroll = () => {
    if (!inside || scrollQueued) return;
    scrollQueued = true;
    requestAnimationFrame(() => {
      scrollQueued = false;
      update(document.elementFromPoint(tx, ty));
    });
  };

  root.addEventListener('pointermove', onMove, { passive: true });
  window.addEventListener('keydown', onKey);
  root.addEventListener('pointerleave', onLeave);
  window.addEventListener('scroll', onScroll, { passive: true });
  return () => {
    cancelAnimationFrame(raf);
    root.removeEventListener('pointermove', onMove);
    root.removeEventListener('pointerleave', onLeave);
    window.removeEventListener('scroll', onScroll);
    window.removeEventListener('keydown', onKey);
    endKeyboard();
    flame.setAttribute('data-hidden', '');
    pool.setAttribute('data-hidden', '');
    pool.removeAttribute('data-over');
    pool.style.removeProperty('transform');
    lit?.removeAttribute('data-lit');
  };
}

function centreMode(root: HTMLElement): () => void {
  const items = Array.from(root.querySelectorAll<HTMLElement>(ITEM));
  // Only one item is lit: of those in the middle band, the one nearest the middle of the
  // screen. Two lit at once would show two dish photos on top of each other (D100).
  const inBand = new Set<HTMLElement>();
  let lit: HTMLElement | null = null;
  const pick = () => {
    const mid = window.innerHeight / 2;
    let best: HTMLElement | null = null;
    let bestDist = Infinity;
    for (const el of inBand) {
      const r = el.getBoundingClientRect();
      const dist = Math.abs(r.top + r.height / 2 - mid);
      if (dist < bestDist) {
        bestDist = dist;
        best = el;
      }
    }
    if (best === lit) return;
    lit?.removeAttribute('data-lit');
    lit = best;
    lit?.setAttribute('data-lit', '');
  };
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        const el = entry.target as HTMLElement;
        if (entry.isIntersecting) inBand.add(el);
        else inBand.delete(el);
      }
      pick();
    },
    { rootMargin: '-45% 0px -45% 0px' },
  );
  // While two items share the band, the nearer one can change without an observer entry.
  let queued = false;
  const onScroll = () => {
    if (inBand.size < 2 || queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      pick();
    });
  };
  items.forEach((el) => io.observe(el));
  window.addEventListener('scroll', onScroll, { passive: true });
  return () => {
    io.disconnect();
    window.removeEventListener('scroll', onScroll);
    items.forEach((el) => el.removeAttribute('data-lit'));
  };
}

/**
 * Keyboard focus and an open allergen toggle keep a dish lit, in every mode. Set as
 * attributes (data-focus, data-open) rather than :focus-within / :has() in CSS, which
 * made every lighting change re-match the whole menu (long tasks in the M2 trace).
 */
function heldLights(root: HTMLElement): () => void {
  const itemOf = (t: EventTarget | null) =>
    t instanceof Element ? t.closest<HTMLElement>(ITEM) : null;
  const syncOpen = (item: HTMLElement) =>
    item.toggleAttribute('data-open', !!item.querySelector('details[open]'));
  const onFocusIn = (e: FocusEvent) => itemOf(e.target)?.setAttribute('data-focus', '');
  const onFocusOut = (e: FocusEvent) => itemOf(e.target)?.removeAttribute('data-focus');
  const onToggle = (e: Event) => {
    const item = itemOf(e.target);
    if (item) syncOpen(item);
  };
  root.querySelectorAll<HTMLElement>(ITEM).forEach(syncOpen);
  const active = itemOf(document.activeElement);
  active?.setAttribute('data-focus', '');
  root.addEventListener('focusin', onFocusIn);
  root.addEventListener('focusout', onFocusOut);
  root.addEventListener('toggle', onToggle, true); // `toggle` does not bubble
  return () => {
    root.removeEventListener('focusin', onFocusIn);
    root.removeEventListener('focusout', onFocusOut);
    root.removeEventListener('toggle', onToggle, true);
    root.querySelectorAll<HTMLElement>('[data-focus], [data-open]').forEach((el) => {
      el.removeAttribute('data-focus');
      el.removeAttribute('data-open');
    });
  };
}

export function CandleLight({ children }: { children: ReactNode }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const flameRef = useRef<HTMLDivElement>(null);
  const sparkRef = useRef<HTMLDivElement>(null);
  const poolRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const flame = flameRef.current;
    const spark = sparkRef.current;
    const pool = poolRef.current;
    if (!root || !flame || !spark || !pool) return;
    const reduce = window.matchMedia(REDUCE);
    const fine = window.matchMedia(FINE);
    let stop: (() => void) | null = null;

    const setup = () => {
      stop?.();
      stop = null;
      root.removeAttribute('data-candle-ready');
      root.removeAttribute('data-candle-mode');
      if (reduce.matches) return;
      const mode: Mode = fine.matches ? 'pointer' : 'centre';
      root.setAttribute('data-candle-ready', '');
      root.setAttribute('data-candle-mode', mode);
      const stopMode =
        mode === 'pointer' ? pointerMode(root, flame, spark, pool) : centreMode(root);
      const stopHeld = heldLights(root);
      stop = () => {
        stopMode();
        stopHeld();
      };
    };

    setup();
    reduce.addEventListener('change', setup);
    fine.addEventListener('change', setup);
    return () => {
      reduce.removeEventListener('change', setup);
      fine.removeEventListener('change', setup);
      stop?.();
      root.removeAttribute('data-candle-ready');
    };
  }, []);

  return (
    <div ref={rootRef} className={styles.root}>
      {/* The candle's light on the wall behind the menu (D86): moves with the flame. */}
      <div ref={poolRef} className={styles.pool} aria-hidden="true" data-hidden="">
        <div className={styles.poolLight} />
      </div>
      {children}
      <div ref={flameRef} className={styles.cursor} aria-hidden="true" data-hidden="">
        <div className={styles.glow} />
        <div className={styles.glowHot} />
        {/* A candle that has burned a while (D105): a melted crater round the wick, an
            uneven rim, wax running down its sides in drips with rounded ends, and a small
            pool of set wax at its foot. */}
        <svg className={styles.candle} viewBox="0 0 20 50">
          <defs>
            <linearGradient id="candle-wax" x1="0" x2="1" y1="0" y2="0">
              <stop offset="0" stopColor="#a9a397" />
              <stop offset="0.3" stopColor="#ede8df" />
              <stop offset="0.68" stopColor="#d9d2c4" />
              <stop offset="1" stopColor="#837e75" />
            </linearGradient>
            <linearGradient id="candle-warm" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor="#f2c985" stopOpacity="0.6" />
              <stop offset="0.4" stopColor="#f2c985" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="candle-drip" x1="0" x2="1" y1="0" y2="0">
              <stop offset="0" stopColor="#d3cbbd" />
              <stop offset="0.45" stopColor="#f7f2e9" />
              <stop offset="1" stopColor="#c9c1b3" />
            </linearGradient>
            <radialGradient id="candle-pool" cx="50%" cy="40%" r="60%">
              <stop offset="0" stopColor="#fff3da" />
              <stop offset="0.6" stopColor="#f4e2c0" />
              <stop offset="1" stopColor="#d8cbb4" />
            </radialGradient>
          </defs>
          {/* Set wax at the foot */}
          <path
            d="M1.2 47.2C1.2 45.8 4 45.4 10 45.4C16 45.4 18.8 45.8 18.8 47.2C18.8 48.6 15.6 49 10 49C4.4 49 1.2 48.6 1.2 47.2Z"
            fill="#cfc7b8"
          />
          <path
            d="M2.6 46.6Q10 45.6 17.4 46.6"
            stroke="#f3eee5"
            strokeWidth="0.5"
            fill="none"
            opacity="0.7"
          />
          {/* Body with an uneven, melted rim */}
          <path
            d="M3 12.5C3 10.6 3.9 9.6 5.2 9.9C6.4 10.2 7.2 11.4 8.6 11.6C10 11.8 11.2 11.1 12.4 10.5C14 9.7 17 9.8 17 12V45.6Q17 47.4 10 47.4Q3 47.4 3 45.6Z"
            fill="url(#candle-wax)"
          />
          <path
            d="M3 12.5C3 10.6 3.9 9.6 5.2 9.9C6.4 10.2 7.2 11.4 8.6 11.6C10 11.8 11.2 11.1 12.4 10.5C14 9.7 17 9.8 17 12V45.6Q17 47.4 10 47.4Q3 47.4 3 45.6Z"
            fill="url(#candle-warm)"
          />
          {/* The melt pool, lit from above, and the shadow under its lip */}
          <ellipse cx="10" cy="11.6" rx="5.4" ry="1.25" fill="url(#candle-pool)" />
          <path
            d="M4.8 11.9Q10 13.6 15.2 11.9"
            stroke="#8c877e"
            strokeWidth="0.6"
            fill="none"
            opacity="0.35"
          />
          {/* Drips: a long one down the left, two down the front, one over the right edge */}
          <path
            d="M3 12.4C2.9 11.1 3.6 10.2 4.8 10.1C5.4 11.4 5.1 14.8 4.9 19C4.8 23.6 5 27.4 4.2 29.4C3.5 30.8 2.6 30.2 2.6 28.6C2.6 25 2.9 18 3 12.4Z"
            fill="url(#candle-drip)"
            stroke="#8c877e"
            strokeOpacity="0.45"
            strokeWidth="0.35"
          />
          <path
            d="M8.2 11.6C9 11.9 9.9 11.9 10.6 11.6C10.8 13.4 10.6 15.8 9.9 16.6C9.2 17.2 8.5 16.6 8.5 15.6C8.4 14.2 8.4 12.8 8.2 11.6Z"
            fill="url(#candle-drip)"
            stroke="#8c877e"
            strokeOpacity="0.45"
            strokeWidth="0.35"
          />
          <path
            d="M11.9 10.8C12.4 12.8 12.6 17 12.4 20.8C12.3 22.6 11.4 22.9 11.1 21.6C10.9 19.6 11.4 14.4 11.9 10.8Z"
            fill="url(#candle-drip)"
            stroke="#8c877e"
            strokeOpacity="0.45"
            strokeWidth="0.35"
          />
          <path
            d="M13.6 10.3C14.8 9.9 16.2 10 17.3 11.2C17.6 12.6 17.4 16 17.4 19.6C17.4 22.4 16.2 22.8 15.6 21.6C15.1 20.4 15.4 17 14.9 14.6C14.6 13 13.9 12.2 13.6 10.3Z"
            fill="url(#candle-drip)"
            stroke="#8c877e"
            strokeOpacity="0.45"
            strokeWidth="0.35"
          />
          <path
            d="M3.7 12.2C3.8 17 3.7 23.5 3.5 27.6M16.4 12C16.5 15 16.5 18.4 16.3 21"
            stroke="#fffaf2"
            strokeWidth="0.45"
            strokeLinecap="round"
            fill="none"
            opacity="0.75"
          />
          {/* Wick, bent and charred, with an ember at its tip */}
          <path
            d="M10 11.4Q9.6 8.2 10.4 5.2"
            stroke="#262422"
            strokeWidth="1.1"
            strokeLinecap="round"
            fill="none"
          />
          <circle cx="10.4" cy="5.2" r="0.7" fill="#9a4a18" />
        </svg>
        <div className={styles.flameWrap}>
          <svg className={styles.flame} viewBox="0 0 20 32">
            <defs>
              <radialGradient id="candle-flame" cx="50%" cy="68%" r="60%">
                <stop offset="0" stopColor="#fff6e0" />
                <stop offset="0.35" stopColor="#f2c985" />
                <stop offset="0.75" stopColor="#e3a54b" />
                <stop offset="1" stopColor="#e3a54b" stopOpacity="0" />
              </radialGradient>
            </defs>
            <path
              d="M10 1C10 1 3 11 3 19.5C3 25.3 6.1 30 10 30C13.9 30 17 25.3 17 19.5C17 11 10 1 10 1Z"
              fill="url(#candle-flame)"
            />
            <ellipse cx="10" cy="24" rx="2.2" ry="3.4" fill="#5a7bb5" opacity="0.35" />
          </svg>
        </div>
        <div ref={sparkRef} className={styles.spark}>
          {Array.from({ length: SPARKS }, (_, i) => (
            <span key={i} />
          ))}
        </div>
      </div>
    </div>
  );
}
