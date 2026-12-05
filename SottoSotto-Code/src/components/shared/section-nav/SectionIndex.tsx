'use client';

import { useEffect, useId, useRef, useState, type CSSProperties, type MouseEvent } from 'react';
import type { SectionLink } from '@/lib/sections';
import { scrollToSection } from '@/motion/scroll-to';
import { useActiveSection } from './useActiveSection';
import styles from './SectionIndex.module.css';

/** Hover magnification reach, in px from the pointer (the macOS Dock effect). */
const REACH = 120;
/** Desktop and tablet show the dock; phones the "Sections" button (tokens.css 48em). */
const DOCK = '(min-width: 48em)';
const HOVER = '(hover: hover) and (pointer: fine)';
const ANNOUNCE_MS = 1600;

/**
 * Floating section index (D86): a page's own table of contents, fixed at the right edge.
 * One list of plain `#id` links (works without JS), three presentations:
 *   desktop (hover)  — a column of ticks; under the pointer the ticks swell and their
 *                      names show, neighbours partly (magnification, no layout)
 *   tablet (touch)   — the same dock; a first tap opens every name, a second picks one
 *   phone            — a "Sections" pill: a ring that fills as the page is read, the
 *                      section's number and rolling name; it opens the list as a sheet
 *                      that rises out of it, numbered, the current one by a flame (D112)
 * The section in view is marked (aria-current) and its name shows briefly when it changes.
 * `named` (Find Us, D126): on laptops and tablets every name shows at all times, on a dark
 * shade from the right edge, so they read over the bright drone film.
 * Magnification writes one CSS variable per item in a rAF while hovered; nothing runs
 * while the page is still. Reduced motion: no transitions.
 */
export function SectionIndex({
  sections,
  label = 'On this page',
  named = false,
}: {
  sections: SectionLink[];
  label?: string;
  /** Show every name at all times on laptops and tablets (Find Us, D126). */
  named?: boolean;
}) {
  const ids = sections.map((s) => s.id);
  const active = useActiveSection(ids);
  const listId = useId();
  const listRef = useRef<HTMLOListElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const pointerType = useRef<string>('mouse');
  const [open, setOpen] = useState(false); // phone sheet, or tablet dock with every name

  // The current section's name shows for a moment when it changes (an attribute, not
  // state: no extra render).
  useEffect(() => {
    const nav = navRef.current;
    if (!active || !nav) return;
    nav.setAttribute('data-announce', '');
    const id = window.setTimeout(() => nav.removeAttribute('data-announce'), ANNOUNCE_MS);
    return () => {
      window.clearTimeout(id);
      nav.removeAttribute('data-announce');
    };
  }, [active]);

  // Hover magnification (fine pointer only).
  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const hover = window.matchMedia(HOVER);
    const dock = window.matchMedia(DOCK);
    const items = Array.from(list.children) as HTMLElement[];
    let centres: number[] = [];
    let y = 0;
    let raf = 0;
    const apply = () => {
      raf = 0;
      items.forEach((item, i) => {
        const d = Math.abs(y - (centres[i] ?? 0));
        const mag = Math.max(0, 1 - d / REACH);
        item.style.setProperty('--mag', (mag * mag * (3 - 2 * mag)).toFixed(3)); // smoothstep
      });
    };
    const onEnter = () => {
      centres = items.map((item) => {
        const r = item.getBoundingClientRect();
        return r.top + r.height / 2;
      });
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || !hover.matches || !dock.matches) return;
      if (!centres.length) onEnter();
      y = e.clientY;
      if (!raf) raf = requestAnimationFrame(apply);
    };
    const onLeave = () => {
      cancelAnimationFrame(raf);
      raf = 0;
      centres = [];
      items.forEach((item) => item.style.removeProperty('--mag'));
    };
    list.addEventListener('pointerenter', onEnter);
    list.addEventListener('pointermove', onMove, { passive: true });
    list.addEventListener('pointerleave', onLeave);
    window.addEventListener('resize', onLeave); // the dock is fixed; only a resize moves it
    return () => {
      cancelAnimationFrame(raf);
      list.removeEventListener('pointerenter', onEnter);
      list.removeEventListener('pointermove', onMove);
      list.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('resize', onLeave);
    };
  }, []);

  // Close on Escape (focus back to the button) or a tap outside.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setOpen(false);
      if (!window.matchMedia(DOCK).matches) buttonRef.current?.focus();
    };
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node;
      if (!listRef.current?.contains(t) && !buttonRef.current?.contains(t)) setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('pointerdown', onDown);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('pointerdown', onDown);
    };
  }, [open]);

  const onToggle = () => {
    setOpen((was) => {
      if (!was) {
        // Focus the current section's link once the sheet is shown.
        requestAnimationFrame(() => {
          const current = listRef.current?.querySelector<HTMLElement>('[aria-current]');
          (current ?? listRef.current?.querySelector<HTMLElement>('a'))?.focus();
        });
      }
      return !was;
    });
  };

  const onPick = (e: MouseEvent<HTMLAnchorElement>, id: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    // Tablet: the first tap on the closed dock opens it to show every name.
    if (!named && window.matchMedia(DOCK).matches && pointerType.current === 'touch' && !open) {
      e.preventDefault();
      setOpen(true);
      return;
    }
    if (scrollToSection(id)) e.preventDefault();
    setOpen(false);
  };

  const current = sections.find((s) => s.id === active);

  return (
    <nav
      ref={navRef}
      aria-label={label}
      className={styles.index}
      data-open={open ? '' : undefined}
      data-named={named ? '' : undefined}
      style={{ '--count': sections.length } as CSSProperties}
    >
      <button
        ref={buttonRef}
        type="button"
        className={styles.toggle}
        aria-expanded={open}
        aria-controls={listId}
        onClick={onToggle}
      >
        {/* Phones (D112): a ring that fills as the page is read, the section's number in it. */}
        <span className={styles.ring} aria-hidden="true">
          <svg viewBox="0 0 32 32">
            <circle className={styles.ringTrack} cx="16" cy="16" r="14" />
            <circle className={styles.ringFill} cx="16" cy="16" r="14" pathLength="100" />
          </svg>
          <span key={active ?? 'none'} className={styles.ringNum}>
            {String(Math.max(ids.indexOf(active ?? ''), 0) + 1).padStart(2, '0')}
          </span>
        </span>
        <span className={styles.toggleText}>
          <span className={`label ${styles.toggleLabel}`}>Sections</span>
          {current ? (
            // Keyed: a new section's name rolls up into place.
            <span key={current.id} className={styles.toggleCurrent}>
              {current.label}
            </span>
          ) : null}
        </span>
        <span className={styles.toggleIcon} aria-hidden="true">
          <span />
          <span />
          <span />
        </span>
      </button>
      <ol
        ref={listRef}
        id={listId}
        className={styles.list}
        onPointerDown={(e) => (pointerType.current = e.pointerType)}
      >
        {sections.map((s, i) => {
          const groupStart = i > 0 && s.group !== sections[i - 1]!.group;
          return (
            <li
              key={s.id}
              className={styles.item}
              data-group-start={groupStart ? '' : undefined}
              style={{ '--i': i } as CSSProperties}
            >
              <a
                href={`#${s.id}`}
                className={styles.link}
                aria-current={active === s.id ? 'location' : undefined}
                onClick={(e) => onPick(e, s.id)}
              >
                {/* Its number is drawn by a CSS counter: no text in the link's name. */}
                <span className={styles.num} aria-hidden="true" />
                <span className={styles.name}>{s.label}</span>
                <span className={styles.tick} aria-hidden="true" />
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
