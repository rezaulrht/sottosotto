import Link from 'next/link';
import { site } from '@/content';
import { weeklySummary } from '@/lib/hours';
import { BookButton } from './BookButton';
import { HoursChip } from './HoursChip';
import { HeaderScroll } from './HeaderScroll';
import { MobileNav } from './MobileNav';
import { NavLinks } from './NavLinks';
import styles from './Header.module.css';

const HEADER_ID = 'site-header';

/** "Tue–Sat · 12–2 & 5–10": the hours' no-JS text, always true. */
const openDays = weeklySummary(site.hours.weekly)
  .filter((row) => row.sessions)
  .map((row) => `${row.days} · ${row.sessions}`)
  .join(', ');

/**
 * Nav left, name centred, Book right (PAGES.md, Global). Transparent at the top of the
 * page; solid and smaller once scrolled (`data-scrolled`, set by HeaderScroll).
 * The logo is the one on the current website (300 × 115 PNG, D80) until the client sends a
 * vector original (Q9). It eases smaller with the header, by transform.
 */
export function Header() {
  return (
    <>
      <HeaderScroll headerId={HEADER_ID} className={styles.sentinel} />
      <header id={HEADER_ID} className={styles.header}>
        <div className={styles.bar}>
          <div className={styles.start}>
            <nav aria-label="Main" className={styles.desktopNav}>
              <NavLinks className={styles.list} linkClassName={styles.link} />
            </nav>
            <div className={styles.mobileNav}>
              <MobileNav
                book={<BookButton />}
                hours={<HoursChip hours={site.hours} summary={openDays} />}
              />
            </div>
          </div>
          <Link href="/" className={styles.wordmark} aria-label={`${site.name}, home`}>
            {/* eslint-disable-next-line @next/next/no-img-element -- static export, tiny PNG */}
            <img
              src="/brand/sotto-sotto-logo.png"
              alt=""
              width={300}
              height={115}
              className={styles.logo}
            />
          </Link>
          <div className={styles.end}>
            <BookButton className={styles.book} />
          </div>
        </div>
      </header>
    </>
  );
}
