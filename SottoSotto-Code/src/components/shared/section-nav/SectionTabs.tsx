'use client';

import { useLayoutEffect, useRef, type MouseEvent } from 'react';
import type { SectionLink } from '@/lib/sections';
import { scrollToSection } from '@/motion/scroll-to';
import { useActiveSection } from './useActiveSection';

/**
 * A row of in-page section tabs (the Menu · Dessert · Wine bar). Plain hash links: without JS they jump and update the URL so it can be shared
 * (`/menu/#dessert`). With JS they glide there (Lenis-aware, clear of the header and any
 * pinned bar) and the section in view is marked `aria-current="location"` (D86).
 * The list is marked `data-sticky-offset` so jumps leave room for it while it is pinned.
 * One underline slides to the current tab (D108), moved with transform; it jumps into place
 * the first time and when it reappears.
 */
export function SectionTabs({
  tabs,
  label,
  className,
  navClassName,
  indicatorClassName,
}: {
  tabs: SectionLink[];
  label: string;
  className?: string;
  /** On the <nav>: where a sticky bar belongs (its parent is the page section). */
  navClassName?: string;
  /** Styles the sliding underline; without it there is none. */
  indicatorClassName?: string;
}) {
  const active = useActiveSection(tabs.map((t) => t.id));
  const listRef = useRef<HTMLUListElement>(null);
  const barRef = useRef<HTMLLIElement>(null);
  const shownRef = useRef(false);

  useLayoutEffect(() => {
    const list = listRef.current;
    const bar = barRef.current;
    if (!list || !bar) return;
    const place = () => {
      const link = active
        ? list.querySelector<HTMLAnchorElement>(`a[href="#${CSS.escape(active)}"]`)
        : null;
      if (!link) {
        bar.removeAttribute('data-on');
        shownRef.current = false;
        return;
      }
      const l = link.getBoundingClientRect();
      const r = list.getBoundingClientRect();
      const t = `translateX(${l.left - r.left}px) scaleX(${l.width})`;
      if (!shownRef.current) {
        bar.style.transition = 'none';
        bar.style.transform = t;
        void bar.offsetWidth;
        bar.style.removeProperty('transition');
        shownRef.current = true;
      } else bar.style.transform = t;
      bar.setAttribute('data-on', '');
    };
    place();
    window.addEventListener('resize', place);
    return () => window.removeEventListener('resize', place);
  }, [active]);

  const onClick = (e: MouseEvent<HTMLAnchorElement>, id: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    if (scrollToSection(id)) e.preventDefault();
  };

  return (
    <nav aria-label={label} className={navClassName}>
      <ul ref={listRef} className={className} data-sticky-offset="">
        {tabs.map((t) => (
          <li key={t.id}>
            <a
              href={`#${t.id}`}
              aria-current={active === t.id ? 'location' : undefined}
              onClick={(e) => onClick(e, t.id)}
            >
              {t.label}
            </a>
          </li>
        ))}
        {indicatorClassName ? (
          <li ref={barRef} className={indicatorClassName} aria-hidden="true" />
        ) : null}
      </ul>
    </nav>
  );
}
