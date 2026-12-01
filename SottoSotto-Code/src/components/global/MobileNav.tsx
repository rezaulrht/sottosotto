'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { usePathname } from 'next/navigation';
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

  const close = () => dialog.current?.close();

  // Close when the route changes (e.g. after following a link).
  useEffect(() => {
    dialog.current?.close();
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
        onClose={() => opener.current?.focus()}
      >
        <div className={styles.inner}>
          <button type="button" className={styles.close} onClick={close}>
            <span className={styles.closeMark} aria-hidden="true" />
            Close
          </button>
          <nav aria-label="Main" className={styles.nav}>
            <NavLinks className={styles.list} linkClassName={styles.link} onNavigate={close} />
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
