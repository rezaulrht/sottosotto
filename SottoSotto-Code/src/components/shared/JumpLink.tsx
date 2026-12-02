'use client';

import type { AnchorHTMLAttributes, MouseEvent } from 'react';
import { scrollToSection } from '@/motion/scroll-to';

interface Props extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> {
  /** Id of the heading to jump to on this page (the section it labels is the target). */
  to: string;
}

/**
 * A link to a section on the same page that glides there like the section index (D86),
 * clear of the header, and moves focus for keyboards. A plain `#id` link without JS.
 */
export function JumpLink({ to, onClick, children, ...rest }: Props) {
  const handle = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    if (scrollToSection(to)) e.preventDefault();
  };
  return (
    <a href={`#${to}`} onClick={handle} {...rest}>
      {children}
    </a>
  );
}
