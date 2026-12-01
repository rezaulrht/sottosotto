'use client';

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Picture } from '@/components/shared/Picture';
import type { ViewerDish } from './DishViewer';
import styles from './DishPreview.module.css';

/*
 * The hover card on laptops (D102). The dishes sit in two columns; pointing at a dish with a
 * photo brings up a card in the style of the phone viewer (photo, course, name, price,
 * description, picked allergen lines) over the other column, level with the dish and kept
 * on screen. Moving to another dish glides the card there and swaps its contents; leaving
 * the dishes fades it away. Hover only, no click. One fixed card, moved with transform.
 * Purely visual (aria-hidden): the same words are in the row. Instant under reduced motion.
 */

const QUERY = '(min-width: 64em) and (pointer: fine)';
const ROW = '[data-photo]';
const EDGE = 16;
const HIDE_DELAY = 140;

export function DishPreview({ dishes }: { dishes: ViewerDish[] }) {
  const cardRef = useRef<HTMLDivElement>(null);
  const rowRef = useRef<HTMLElement | null>(null);
  const shownRef = useRef(false);
  const [id, setId] = useState<string | null>(null);
  // Hidden cards keep their last dish, so they fade out with it rather than empty.
  const [open, setOpen] = useState(false);
  const [lines, setLines] = useState<string[]>([]);
  const dish = id ? dishes.find((d) => d.id === id) : undefined;

  /** Over the other column, level with the row, never under the header or off screen. */
  const place = useCallback(() => {
    const card = cardRef.current;
    const row = rowRef.current;
    const grid = row?.parentElement;
    if (!card || !row || !grid) return;
    const g = grid.getBoundingClientRect();
    const r = row.getBoundingClientRect();
    const gap = parseFloat(getComputedStyle(grid).columnGap) || 0;
    const colW = (g.width - gap) / 2;
    const inLeft = r.left + r.width / 2 < g.left + g.width / 2;
    card.style.width = `${colW}px`;
    card.dataset.side = inLeft ? 'right' : 'left';
    const header = document.querySelector('header')?.getBoundingClientRect().bottom ?? 0;
    const minTop = Math.max(header, 0) + EDGE;
    // On a short screen the photo gives way, so the whole card always fits.
    const photo = card.querySelector<HTMLElement>('[data-preview-photo]');
    card.style.removeProperty('--photo-max');
    const room = window.innerHeight - minTop - EDGE;
    if (photo && card.offsetHeight > room) {
      const text = card.offsetHeight - photo.offsetHeight;
      card.style.setProperty('--photo-max', `${Math.max(120, room - text)}px`);
    }
    const h = card.offsetHeight;
    const top = Math.max(
      Math.min(r.top + r.height / 2 - h / 2, window.innerHeight - h - EDGE),
      minTop,
    );
    // Against the dish's side when the column is wider than the card.
    const x = inLeft ? g.left + colW + gap : g.left + colW - card.offsetWidth;
    if (!shownRef.current) {
      // Appear in place rather than glide in from the last spot.
      card.style.transition = 'none';
      card.style.setProperty('--x', `${x}px`);
      card.style.setProperty('--y', `${top}px`);
      void card.offsetWidth;
      card.style.removeProperty('transition');
      shownRef.current = true;
    } else {
      card.style.setProperty('--x', `${x}px`);
      card.style.setProperty('--y', `${top}px`);
    }
  }, []);

  useLayoutEffect(() => {
    if (open) place();
  }, [id, open, place]);

  useEffect(() => {
    const media = window.matchMedia(QUERY);
    let stop: (() => void) | null = null;

    const start = () => {
      let px = -1;
      let py = -1;
      let hide = 0;
      let queued = false;

      const close = () => {
        window.clearTimeout(hide);
        rowRef.current = null;
        shownRef.current = false;
        setOpen(false);
      };

      /** `now`: close at once (no grace for crossing a gap between dishes). */
      const point = (target: Element | null, now = false) => {
        const row = target?.closest<HTMLElement>(ROW) ?? null;
        if (row === rowRef.current) return;
        if (!row) {
          if (!rowRef.current) return;
          window.clearTimeout(hide);
          if (now) close();
          else hide = window.setTimeout(close, HIDE_DELAY);
          return;
        }
        window.clearTimeout(hide);
        rowRef.current = row;
        const next = row.dataset.item!;
        setLines(
          Array.from(
            row.querySelectorAll<HTMLElement>('[data-allergen]:not([hidden])'),
            (el) => el.textContent ?? '',
          ),
        );
        setId(next);
        setOpen(true);
        place();
      };

      const onMove = (e: PointerEvent) => {
        if (e.pointerType === 'touch') return;
        px = e.clientX;
        py = e.clientY;
        point(e.target as Element);
      };
      // The pointer left the page (to the scrollbar, the browser's edge, another window):
      // nothing is under it any more, and no moves will come to say so (D117).
      const onOut = (e: MouseEvent) => {
        if (e.relatedTarget) return;
        px = -1;
        point(null, true);
      };
      const onBlur = () => {
        px = -1;
        point(null, true);
      };
      // A press anywhere but on a dish closes it too.
      const onDown = (e: PointerEvent) => {
        if (!(e.target as Element | null)?.closest(ROW)) point(null, true);
      };
      // The card is fixed: when the page scrolls under a still pointer, follow what is there
      // now, at once (a fast scroll must not leave a dish's card behind, D117).
      const onScroll = () => {
        if (queued) return;
        queued = true;
        requestAnimationFrame(() => {
          queued = false;
          if (px < 0) {
            point(null, true);
            return;
          }
          point(document.elementFromPoint(px, py), true);
          if (rowRef.current) place();
        });
      };
      document.addEventListener('pointermove', onMove, { passive: true });
      document.addEventListener('mouseout', onOut);
      document.addEventListener('pointerdown', onDown, true);
      window.addEventListener('blur', onBlur);
      window.addEventListener('scroll', onScroll, { passive: true });
      return () => {
        document.removeEventListener('pointermove', onMove);
        document.removeEventListener('mouseout', onOut);
        document.removeEventListener('pointerdown', onDown, true);
        window.removeEventListener('blur', onBlur);
        window.removeEventListener('scroll', onScroll);
        close();
      };
    };

    const setup = () => {
      stop?.();
      stop = media.matches ? start() : null;
    };
    setup();
    media.addEventListener('change', setup);
    return () => {
      media.removeEventListener('change', setup);
      stop?.();
    };
  }, [place]);

  return (
    <div
      ref={cardRef}
      className={styles.card}
      data-dish-preview=""
      data-open={open && dish ? '' : undefined}
      aria-hidden="true"
    >
      {dish ? (
        <div key={dish.id} className={styles.slide}>
          <div className={styles.photo} data-preview-photo="">
            <Picture image={dish.image} alt="" sizes="40vw" />
          </div>
          <div className={styles.text}>
            <p className={`label ${styles.course}`}>{dish.course}</p>
            <div className={styles.head}>
              <p className={styles.name}>{dish.name}</p>
              <span className={styles.price}>{dish.price}</span>
            </div>
            {dish.description ? <p className={styles.description}>{dish.description}</p> : null}
            {lines.length ? (
              <ul className={styles.lines}>
                {lines.map((l) => (
                  <li key={l}>{l}</li>
                ))}
              </ul>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}
