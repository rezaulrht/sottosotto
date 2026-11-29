'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { NavLinks } from './NavLinks';
import styles from './MobileNav.module.css';

/**
 * Full-screen overlay menu for small screens. A native modal <dialog> gives focus
 * trapping, Escape to close and an inert page. Book a Table stays in the header.
 * `book` is the Book a Table button, rendered by the server Header (it reads site.json).
 * Following it opens Hospres in a new tab, so the menu closes first.
 */
export function MobileNav({ book }: { book: ReactNode }) {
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
            Close
          </button>
          <nav aria-label="Main">
            <NavLinks className={styles.list} linkClassName={styles.link} onNavigate={close} />
          </nav>
          {/* The link inside handles keys; this only closes the menu when it is followed. */}
          <div onClick={close}>{book}</div>
        </div>
      </dialog>
    </>
  );
}
