'use client';

import { useEffect, useLayoutEffect, useRef, type MouseEvent } from 'react';
import type { SectionLink } from '@/lib/sections';
import { scrollToSection } from '@/motion/scroll-to';
import styles from './ChapterIndex.module.css';

/*
 * The desktop section index (D130, chosen by the client from the prototypes of 2026-12-06):
 * the page's section names at the right edge, on a gold thread.
 *  - The section in view is large and gold, its neighbours a little larger, the rest small;
 *    short pages (8 sections or fewer) are set larger throughout.
 *  - The Menu's 20 groups are folded into chapters (Food, Dessert & cheese, Wine, Bar): the
 *    chapter you are in opens, the others are one line each, so it is never crowded.
 *  - A thread runs down the right of the names; it fills gold down to the section in view,
 *    where a bead sits, and each name has a short tick to it.
 *  - It sits on a soft dark band, so it reads over a bright film frame; no page content
 *    moves for it. A price under a name turns gold so it stays readable (`data-index-watch`).
 *    Over a feature photo sharing the edge (`data-index-quiet`, the Venue's entrance) the
 *    names fade and the thread stays.
 * Phones and small tablets keep the Sections pill (SectionIndex).
 */

/** Chapter names for the Menu's groups (lib/sections.ts menuSections). */
const CHAPTERS: Record<string, string> = {
  menu: 'Food',
  dessert: 'Dessert & cheese',
  wine: 'Wine',
  bar: 'Bar',
};

/** Up to this many sections, a page's names are set larger. */
const FEW = 8;

function pick(e: MouseEvent<HTMLAnchorElement>, id: string) {
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
  if (scrollToSection(id)) e.preventDefault();
}

/** Size step by distance from the section in view: 0 here, 1 next to it, 2 the rest. */
const step = (d: number) => (d === 0 ? 0 : d === 1 ? 1 : 2);

export function ChapterIndex({
  sections,
  active,
  label,
}: {
  sections: SectionLink[];
  active: string | null;
  label: string;
}) {
  const at = Math.max(
    0,
    sections.findIndex((s) => s.id === active),
  );
  const navRef = useRef<HTMLElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  // The thread runs from the first name shown to the last; the bead sits at the section in
  // view. Measured from the names, again whenever the list changes size (a chapter opening
  // or closing animates its height).
  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const measure = () => {
      const box = list.getBoundingClientRect();
      const mid = (el: Element | null | undefined) => {
        if (!el) return 0;
        const r = el.getBoundingClientRect();
        return r.top + r.height / 2 - box.top;
      };
      // Names inside a closed chapter are folded away: skip them.
      const shown = Array.from(list.querySelectorAll('a')).filter(
        (a) => !a.closest(`.${styles.chapterBody}`) || a.closest('[data-open]'),
      );
      list.style.setProperty('--first', `${mid(shown[0])}px`);
      list.style.setProperty('--last', `${mid(shown.at(-1))}px`);
      list.style.setProperty('--bead', `${mid(list.querySelector('a[aria-current]'))}px`);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(list);
    return () => ro.disconnect();
  }, [at]);

  // A price under a name turns gold, so it stays readable through the band (the client's
  // choice over hiding names or a show/hide button). Prices carry `data-index-watch`.
  useEffect(() => {
    const nav = navRef.current;
    if (!nav) return;
    let frame = 0;
    const check = () => {
      frame = 0;
      if (getComputedStyle(nav).display === 'none') return;
      // The area the names take (the rail), a little wider: a price between two names
      // counts too.
      const rail = listRef.current?.getBoundingClientRect();
      if (!rail) return;
      const pad = 12;
      const raised: DOMRect[] = [];
      document.querySelectorAll<HTMLElement>('[data-index-watch]').forEach((el) => {
        const r = el.getBoundingClientRect();
        const under =
          r.bottom > 0 &&
          r.top < window.innerHeight &&
          r.left < rail.right &&
          r.right > rail.left - pad &&
          r.top < rail.bottom + pad &&
          r.bottom > rail.top - pad;
        el.toggleAttribute('data-under-index', under);
        // Its row is a layer of its own (the candle's light): lift the row with it, or the
        // price stays under the band's shade.
        el.closest('[data-candle-item]')?.toggleAttribute('data-under-index-row', under);
        if (under) raised.push(r);
      });
      // A name right on top of a gold price softens for that moment, so the price reads.
      nav.querySelectorAll('a').forEach((a) => {
        const n = a.getBoundingClientRect();
        const over = raised.some(
          (r) => n.left < r.right && n.right > r.left && n.top < r.bottom && n.bottom > r.top,
        );
        a.toggleAttribute('data-yield', over);
      });
    };
    const on = () => {
      if (!frame) frame = requestAnimationFrame(check);
    };
    window.addEventListener('scroll', on, { passive: true });
    // Once more where a glide comes to rest (a jump's last frame can precede it).
    window.addEventListener('scrollend', on);
    window.addEventListener('resize', on);
    const ro = new ResizeObserver(on);
    if (listRef.current) ro.observe(listRef.current);
    on();
    return () => {
      window.removeEventListener('scroll', on);
      window.removeEventListener('scrollend', on);
      window.removeEventListener('resize', on);
      ro.disconnect();
      cancelAnimationFrame(frame);
      document.querySelectorAll('[data-under-index], [data-under-index-row]').forEach((el) => {
        el.removeAttribute('data-under-index');
        el.removeAttribute('data-under-index-row');
      });
    };
  }, [at]);

  // Quiet over a feature photo that shares the right edge (`data-index-quiet`): the names
  // fade, the thread and bead stay; pointing at the index brings the names back.
  useEffect(() => {
    const quiet = document.querySelectorAll('[data-index-quiet]');
    const nav = navRef.current;
    if (!quiet.length || !nav) return;
    const on = new Set<Element>();
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => (e.isIntersecting ? on.add(e.target) : on.delete(e.target)));
        nav.toggleAttribute('data-quiet', on.size > 0);
      },
      { rootMargin: '-35% 0px -35% 0px' },
    );
    quiet.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  // Consecutive runs of the same group; a page without groups is one run with no title.
  const runs: Array<{ key: string; items: Array<SectionLink & { i: number }> }> = [];
  sections.forEach((s, i) => {
    const key = s.group ?? '';
    const last = runs.at(-1);
    if (last && last.key === key) last.items.push({ ...s, i });
    else runs.push({ key, items: [{ ...s, i }] });
  });

  const item = (s: SectionLink & { i: number }, tabbable = true) => (
    <li key={s.id} className={styles.item} data-step={step(Math.abs(s.i - at))}>
      <a
        href={`#${s.id}`}
        aria-current={s.i === at ? 'location' : undefined}
        tabIndex={tabbable ? undefined : -1}
        onClick={(e) => pick(e, s.id)}
      >
        {s.label}
      </a>
    </li>
  );

  return (
    <>
      <nav
        ref={navRef}
        aria-label={label}
        className={styles.index}
        data-few={sections.length <= FEW ? '' : undefined}
        data-chapter-index=""
      >
        <div ref={listRef} className={styles.rail}>
          <span className={styles.thread} aria-hidden="true" />
          <span className={styles.threadFill} aria-hidden="true" />
          <span className={styles.threadBead} aria-hidden="true" />
          <ol className={styles.list}>
            {runs.map((run) => {
              const title = CHAPTERS[run.key];
              // A one-section group (the Menu's "Welcome") or a page without groups: the names.
              if (!title) return run.items.map((s) => item(s));
              const open = run.items.some((s) => s.i === at);
              return (
                <li key={run.key} className={styles.chapter} data-open={open ? '' : undefined}>
                  <a
                    className={styles.chapterTitle}
                    href={`#${run.items[0]!.id}`}
                    onClick={(e) => pick(e, run.items[0]!.id)}
                    aria-expanded={open}
                  >
                    {title}
                    <span className={styles.chapterCount}>{run.items.length}</span>
                  </a>
                  <div className={styles.chapterBody}>
                    <ol>{run.items.map((s) => item(s, open))}</ol>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </nav>
      {/* The shade is its own layer, under any lifted price row, which is under the names:
        a gold price reads above the shade and the names stay clickable above both. */}
      <div className={styles.shade} aria-hidden="true" />
    </>
  );
}
