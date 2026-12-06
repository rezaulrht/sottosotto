'use client';

import { useEffect, useRef, useSyncExternalStore } from 'react';
import { allergenSlug } from '@/lib/allergens';
import styles from './Allergens.module.css';

/*
 * Allergen picker (D100, the client's brief of 2026-12-01). The guest taps the allergens
 * that affect them; every item that contains one gets a red line naming it and whether the
 * kitchen can make it without. Nothing is hidden or filtered, and with nothing picked the
 * menu shows no allergen lines at all. The picked set lives in a tiny store shared with the
 * echo lines in the Dessert and Wine sections, and in sessionStorage for the visit.
 */

const KEY = 'sotto:allergens';
let picked: ReadonlySet<string> = new Set();
const listeners = new Set<() => void>();
const EMPTY: ReadonlySet<string> = new Set();

function setPicked(next: ReadonlySet<string>) {
  picked = next;
  try {
    sessionStorage.setItem(KEY, JSON.stringify([...next]));
  } catch {
    /* storage off: the choice lasts for this page only */
  }
  listeners.forEach((l) => l());
}
let restored = false;
/** The picks saved earlier in this visit, read once when the first component subscribes. */
function restore() {
  restored = true;
  try {
    const saved = JSON.parse(sessionStorage.getItem(KEY) ?? '[]') as unknown;
    if (Array.isArray(saved)) {
      picked = new Set(saved.filter((s): s is string => typeof s === 'string'));
    }
  } catch {
    /* nothing saved */
  }
}
function subscribe(l: () => void) {
  if (!restored) restore();
  listeners.add(l);
  return () => listeners.delete(l);
}

const usePicked = () =>
  useSyncExternalStore(
    subscribe,
    () => picked,
    () => EMPTY,
  );

/** Shows the picked lines under every item in the scope and marks the items. */
function apply(scope: HTMLElement, slugs: ReadonlySet<string>): number {
  scope.querySelectorAll<HTMLElement>('[data-allergen]').forEach((el) => {
    el.hidden = !slugs.has(el.dataset.allergen!);
  });
  scope.toggleAttribute('data-allergen-any', slugs.size > 0);
  let marked = 0;
  scope.querySelectorAll<HTMLElement>('[data-candle-item]').forEach((item) => {
    const on = !!item.querySelector('[data-allergen]:not([hidden])');
    item.toggleAttribute('data-marked', on);
    if (on) marked += 1;
  });
  return marked;
}

interface Copy {
  heading: string;
  explainer: string;
  clear: string;
}

export function AllergenPicker({ categories, copy }: { categories: string[]; copy: Copy }) {
  const all = usePicked();
  // Only the client's categories count, whatever an older visit saved.
  const slugs: ReadonlySet<string> = new Set(
    categories.map(allergenSlug).filter((s) => all.has(s)),
  );
  const statusRef = useRef<HTMLParagraphElement>(null);
  const key = [...slugs].join(' ');

  useEffect(() => {
    const scope = document.querySelector<HTMLElement>('[data-allergen-scope]');
    const status = statusRef.current;
    if (!scope || !status) return;
    const on = new Set(key ? key.split(' ') : []);
    const marked = apply(scope, on);
    status.textContent = !on.size
      ? ''
      : marked
        ? `${marked} ${marked === 1 ? 'item' : 'items'} marked in red.`
        : 'Nothing marked: no item on our allergy forms lists this.';
  }, [key]);

  const toggle = (slug: string) => {
    const next = new Set(picked); // the store, not this render: two quick taps both count
    if (next.has(slug)) next.delete(slug);
    else next.add(slug);
    setPicked(next);
  };

  return (
    <div id="allergens" className={styles.picker} role="group" aria-labelledby="allergens-heading">
      <div className={styles.pickerHead}>
        <h3 id="allergens-heading" className={`label ${styles.heading}`}>
          {copy.heading}
        </h3>
        <p className={styles.explainer}>{copy.explainer}</p>
      </div>
      <ul className={styles.chips}>
        {categories.map((name) => {
          const slug = allergenSlug(name);
          const on = slugs.has(slug);
          return (
            <li key={slug}>
              <button
                type="button"
                className={styles.chip}
                aria-pressed={on}
                onClick={() => toggle(slug)}
              >
                {name}
              </button>
            </li>
          );
        })}
        {slugs.size ? (
          <li>
            <button type="button" className={styles.clear} onClick={() => setPicked(new Set())}>
              {copy.clear}
            </button>
          </li>
        ) : null}
      </ul>
      <p ref={statusRef} className={styles.status} role="status" />
    </div>
  );
}

/** "Marked in red: Nuts, Eggs · Change" at the top of the Dessert and Wine sections. */
export function AllergenEcho({
  categories,
  copy,
  note,
}: {
  categories: string[];
  copy: { echo: string; change: string };
  /** Shown under the echo while anything is picked (the Wine tab's "please ask staff"). */
  note?: string;
}) {
  const slugs = usePicked();
  // Only the client's categories: an old saved pick that is no longer one shows nothing (D129).
  const names = categories.filter((c) => slugs.has(allergenSlug(c)));
  if (!names.length) return null;
  return (
    <div className={styles.echo}>
      <p>
        <span className={styles.echoLabel}>{copy.echo}</span> {names.join(', ')} ·{' '}
        <a href="#allergens">{copy.change}</a>
      </p>
      {note ? <p className={styles.echoNote}>{note}</p> : null}
    </div>
  );
}

/**
 * A small pill pinned under the Menu tabs while anything is picked (D116): which allergens
 * are marked in red, and a way to clear them without scrolling back to the chips.
 */
export function AllergenSummary({
  categories,
  copy,
}: {
  categories: string[];
  copy: { echo: string; clear: string };
}) {
  const slugs = usePicked();
  const names = categories.filter((c) => slugs.has(allergenSlug(c)));
  if (!names.length) return null;
  return (
    <div className={styles.summary}>
      <p className={styles.summaryPill}>
        <span className={styles.summaryText}>
          {copy.echo} {names.join(', ')}
        </span>
        <button type="button" className={styles.summaryClear} onClick={() => setPicked(new Set())}>
          {copy.clear}
        </button>
      </p>
    </div>
  );
}
