'use client';

import { useEffect, useState } from 'react';
import { sectionFor } from '@/motion/scroll-to';

/**
 * The section in view (D86), by IntersectionObserver: no scroll listener, no work while
 * the page is still. A thin band a third of the way down the screen; the section crossing
 * it is the current one. Ids are the link targets (a section or its heading). Returns null
 * until a section reaches the band (e.g. over the Find Us landing).
 */
export function useActiveSection(ids: readonly string[]): string | null {
  const [active, setActive] = useState<string | null>(null);
  const key = ids.join('|');

  useEffect(() => {
    const byElement = new Map<Element, string>();
    for (const id of key.split('|')) {
      const section = id ? sectionFor(id) : null;
      if (section) byElement.set(section, id);
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(byElement.get(entry.target) ?? null);
        }
      },
      { rootMargin: '-33% 0px -66% 0px' },
    );
    byElement.forEach((_, el) => io.observe(el));

    // The band is a third of the way down, so a short last section may never reach it:
    // at the very bottom of the page the last section is the current one.
    const last = [...byElement.values()].at(-1);
    const end = document.createElement('div');
    end.setAttribute('aria-hidden', 'true');
    end.style.cssText = 'height:1px;margin-top:-1px;pointer-events:none;'; // last in the page
    document.body.append(end);
    const bottom = new IntersectionObserver((entries) => {
      if (last && entries.some((e) => e.isIntersecting)) setActive(last);
    });
    bottom.observe(end);
    return () => {
      io.disconnect();
      bottom.disconnect();
      end.remove();
    };
  }, [key]);

  return active;
}
