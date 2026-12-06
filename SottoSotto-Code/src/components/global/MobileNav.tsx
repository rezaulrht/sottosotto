'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { isCurrent } from '@/lib/nav';
import { NavLinks } from './NavLinks';
import styles from './MobileNav.module.css';

/**
 * Full-screen overlay menu for small screens. A native modal <dialog> gives focus
 * trapping, Escape to close and an inert page. Book a Table stays in the header.
 * D116: the pages are numbered, set large, and arrive one after another, each drawing a
 * gold line; the current page is gold italic beside a small flame; a warm candle glow
 * lights the foot, where today's hours and Book a Table wait.
 * `book` is the Book a Table button, rendered by the server Header (it reads site.json).
 * Following it opens Hospres in a new tab, so the menu closes first.
 */
export function MobileNav({ book, hours }: { book: ReactNode; hours?: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const pathname = usePathname();
  /** Closed because a link was followed: focus stays with the new page, not the button. */
  const leaving = useRef(false);

  const close = () => dialog.current?.close();
  // Following a link to another page: close without handing focus back to the button.
  const navigate = (href: string) => {
    leaving.current = !isCurrent(href, pathname);
    close();
  };

  // Close when the route changes (e.g. after following a link). Focus is not handed back to
  // the menu button there: it would keep the header from tucking away on scroll (D129).
  useEffect(() => {
    const d = dialog.current;
    if (!d?.open) return;
    leaving.current = true;
    d.close();
  }, [pathname]);

  return (
    <>
      <button
        ref={opener}
        type="button"
        className={styles.toggle}
        aria-haspopup="dialog"
        onClick={() => dialog.current?.showModal()}
      >
        <span className={styles.bars} aria-hidden="true" />
        <span className="sr-only">Open menu</span>
      </button>
      <dialog
        ref={dialog}
        className={styles.dialog}
        aria-label="Site menu"
        onClose={() => {
          if (!leaving.current) {
            opener.current?.focus();
            return;
          }
          // Going to another page: the browser has just put focus back on the menu button;
          // let it go, so the header can tuck away as the new page is read (D129).
          leaving.current = false;
          if (document.activeElement === opener.current) opener.current?.blur();
        }}
      >
        <div className={styles.inner}>
          <button type="button" className={styles.close} onClick={close}>
            <span className={styles.closeMark} aria-hidden="true" />
            Close
          </button>
          <nav aria-label="Main" className={styles.nav}>
            <NavLinks className={styles.list} linkClassName={styles.link} onNavigate={navigate} />
          </nav>
          <div className={styles.foot}>
            {hours}
            {/* The link inside handles keys; this only closes the menu when it is followed. */}
            <div onClick={close}>{book}</div>
          </div>
        </div>
      </dialog>
    </>
  );
}
