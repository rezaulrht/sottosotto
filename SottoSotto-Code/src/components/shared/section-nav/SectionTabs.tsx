'use client';

import type { MouseEvent } from 'react';
import type { SectionLink } from '@/lib/sections';
import { scrollToSection } from '@/motion/scroll-to';
import { useActiveSection } from './useActiveSection';

/**
 * A row of in-page section tabs (the Menu · Dessert · Wine bar). Plain hash links: without JS they jump and update the URL so it can be shared
 * (`/menu/#dessert`). With JS they glide there (Lenis-aware, clear of the header and any
 * pinned bar) and the section in view is marked `aria-current="location"` (D86).
 * The list is marked `data-sticky-offset` so jumps leave room for it while it is pinned.
 */
export function SectionTabs({
  tabs,
  label,
  className,
}: {
  tabs: SectionLink[];
  label: string;
  className?: string;
}) {
  const active = useActiveSection(tabs.map((t) => t.id));

  const onClick = (e: MouseEvent<HTMLAnchorElement>, id: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    if (scrollToSection(id)) e.preventDefault();
  };

  return (
    <nav aria-label={label}>
      <ul className={className} data-sticky-offset="">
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
      </ul>
    </nav>
  );
}
