'use client';

import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react';
import { Picture } from '@/components/shared/Picture';
import type { ManifestEntry } from '@/content/schemas';
import styles from './DishViewer.module.css';

/*
 * The dish viewer for touch screens (D101). Phones and tablets have no hover, so each dish
 * with a photo carries a "See the dish" button (thumbnail and words); tapping it opens this
 * sheet: the photo full width, the dish's course, name, price and description, and the red
 * allergen lines the guest has picked. Swipe sideways (or the arrows, or ← →) for the next
 * dish, swipe down (or ×, Escape, a tap outside) to close. A native modal <dialog>: focus is
 * kept inside and returned to the button. Opening and closing are CSS transitions; under
 * reduced motion they are instant.
 */

export interface ViewerDish {
  id: string;
  name: string;
  course: string;
  description: string | null;
  price: string;
  image: ManifestEntry;
}

const SWIPE = 60;
const DISMISS = 90;

export function DishViewer({ dishes }: { dishes: ViewerDish[] }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const [dir, setDir] = useState<'next' | 'prev' | 'none'>('none');
  const [lines, setLines] = useState<string[]>([]);
  const drag = useRef<{ x: number; y: number; id: number } | null>(null);

  const dish = dishes[index];

  /** The red lines the guest has picked, read from the dish's row on the page. */
  const linesFor = (id: string) =>
    Array.from(
      document.querySelectorAll<HTMLElement>(
        `[data-item="${id}"] [data-allergen]:not([hidden]), [data-allergen-any] [data-item="${id}"] [data-allergen-nodata]`,
      ),
    ).map((el) => el.textContent ?? '');

  const show = useCallback(
    (next: number, direction: 'next' | 'prev' | 'none') => {
      const n = (next + dishes.length) % dishes.length;
      setDir(direction);
      setIndex(n);
      setLines(linesFor(dishes[n]!.id));
    },
    [dishes],
  );

  const close = useCallback(() => dialogRef.current?.close(), []);

  // Any "See the dish" button on the page opens the viewer on its dish.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const button = (e.target as Element | null)?.closest<HTMLElement>('[data-view-dish]');
      if (!button) return;
      const i = dishes.findIndex((d) => d.id === button.dataset.viewDish);
      if (i < 0) return;
      show(i, 'none');
      const dialog = dialogRef.current;
      if (dialog && !dialog.open) {
        dialog.showModal();
        document.documentElement.dataset.viewerOpen = '';
      }
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, [dishes, show]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const onClose = () => delete document.documentElement.dataset.viewerOpen;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') show(index + 1, 'next');
      if (e.key === 'ArrowLeft') show(index - 1, 'prev');
    };
    dialog.addEventListener('close', onClose);
    dialog.addEventListener('keydown', onKey);
    return () => {
      dialog.removeEventListener('close', onClose);
      dialog.removeEventListener('keydown', onKey);
    };
  }, [index, show]);

  // Swipe: sideways for the next dish; down, following the finger, to close.
  const onPointerDown = (e: PointerEvent) => {
    if (e.pointerType === 'mouse' || (e.target as Element).closest('button')) return;
    drag.current = { x: e.clientX, y: e.clientY, id: e.pointerId };
  };
  const onPointerMove = (e: PointerEvent) => {
    const d = drag.current;
    const sheet = sheetRef.current;
    if (!d || !sheet || d.id !== e.pointerId) return;
    const dy = e.clientY - d.y;
    if (dy > 0 && dy > Math.abs(e.clientX - d.x)) {
      sheet.dataset.dragging = '';
      sheet.style.transform = `translateY(${dy}px)`;
    }
  };
  const onPointerUp = (e: PointerEvent) => {
    const d = drag.current;
    const sheet = sheetRef.current;
    drag.current = null;
    if (!d || !sheet) return;
    delete sheet.dataset.dragging;
    sheet.style.removeProperty('transform');
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    if (dy > DISMISS && dy > Math.abs(dx)) close();
    else if (Math.abs(dx) > SWIPE && Math.abs(dx) > Math.abs(dy)) {
      show(index + (dx < 0 ? 1 : -1), dx < 0 ? 'next' : 'prev');
    }
  };

  if (!dish) return null;
  return (
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      aria-labelledby="dish-viewer-name"
      // A tap on the dimmed page around the sheet closes it.
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <div
        ref={sheetRef}
        className={styles.sheet}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        <span className={styles.grip} aria-hidden="true" />
        <div key={dish.id} className={styles.slide} data-dir={dir}>
          <div className={styles.photo}>
            <Picture image={dish.image} alt={dish.name} sizes="(min-width: 48em) 36rem, 100vw" />
          </div>
          <div className={styles.text}>
            <p className={`label ${styles.course}`}>{dish.course}</p>
            <div className={styles.head}>
              <h2 id="dish-viewer-name" className={styles.name}>
                {dish.name}
              </h2>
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
        <div className={styles.nav}>
          <button
            type="button"
            className={styles.step}
            onClick={() => show(index - 1, 'prev')}
            aria-label="Previous dish"
          >
            <span aria-hidden="true">←</span>
          </button>
          <p className={styles.count} aria-live="polite">
            {index + 1} / {dishes.length}
          </p>
          <button
            type="button"
            className={styles.step}
            onClick={() => show(index + 1, 'next')}
            aria-label="Next dish"
          >
            <span aria-hidden="true">→</span>
          </button>
        </div>
        <button type="button" className={styles.close} onClick={close} aria-label="Close">
          <span aria-hidden="true" />
        </button>
      </div>
    </dialog>
  );
}
