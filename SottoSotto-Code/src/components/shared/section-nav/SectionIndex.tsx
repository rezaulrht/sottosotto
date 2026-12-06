'use client';

import { useEffect, useId, useRef, useState, type CSSProperties, type MouseEvent } from 'react';
import { infoSection, type SectionLink } from '@/lib/sections';
import { scrollToSection } from '@/motion/scroll-to';
import { ChapterIndex } from './ChapterIndex';
import { useActiveSection } from './useActiveSection';
import styles from './SectionIndex.module.css';

/**
 * A page's section index (D86): its own table of contents, as plain `#id` links (they work
 * without JS). Two presentations, one active section:
 *   desktop and tablets (48em+) — the section names on a gold thread at the right edge
 *                                  (ChapterIndex, D130);
 *   phones                      — a "Sections" pill: a ring that fills as the page is read,
 *                                  the section's number and rolling name; it opens the list as
 *                                  a sheet that rises out of it, the current one by a flame
 *                                  (D112).
 * Every index ends with "Info", the footer (D131). Reduced motion: no transitions.
 */
export function SectionIndex({
  sections: pageSections,
  label = 'On this page',
}: {
  sections: SectionLink[];
  label?: string;
}) {
  // Every page ends with the footer: "Info" (D131).
  const sections = [...pageSections, infoSection];
  const ids = sections.map((s) => s.id);
  const active = useActiveSection(ids);
  const listId = useId();
  const listRef = useRef<HTMLOListElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);

  // Close on Escape (focus back to the button) or a tap outside.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setOpen(false);
      buttonRef.current?.focus();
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
    if (scrollToSection(id)) e.preventDefault();
    setOpen(false);
  };

  const current = sections.find((s) => s.id === active);

  return (
    <>
      <ChapterIndex sections={sections} active={active} label={label} />
      <nav
        aria-label={label}
        className={styles.index}
        data-open={open ? '' : undefined}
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
          {/* A ring that fills as the page is read, the section's number in it (D112). */}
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
        <ol ref={listRef} id={listId} className={styles.list}>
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
                </a>
              </li>
            );
          })}
        </ol>
      </nav>
    </>
  );
}
