import type { Metadata } from 'next';
import Link from 'next/link';
import { seo } from '@/content';
import styles from './pages.module.css';

export const metadata: Metadata = {
  title: seo.pages.notFound.title,
  description: seo.pages.notFound.description,
};

export default function NotFound() {
  return (
    <div className={styles.bookStage} data-meets-footer="">
      <span className={styles.bookGlow} aria-hidden="true" />
      <div className={`container ${styles.lostCentre}`}>
        {/* A candle that goes out and lights again (D116): the page that wasn't there. */}
        <div className={styles.lostCandle} aria-hidden="true">
          <span className={styles.lostSmoke} />
          <span className={styles.lostFlame} />
          <span className={styles.lostWax} />
        </div>
        <h1 className={styles.lost}>{seo.pages.notFound.title}</h1>
        <p className={`${styles.lead} ${styles.lostLead}`}>{seo.pages.notFound.description}</p>
        <Link href="/" className={styles.textLink}>
          Home
        </Link>
      </div>
    </div>
  );
}
