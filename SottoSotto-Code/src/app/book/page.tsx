import { BookButton } from '@/components/global/BookButton';
import { OpeningTimes } from '@/components/global/OpeningTimes';
import { pageMetadata, site } from '@/content';
import styles from '../pages.module.css';

export const metadata = pageMetadata('book', '/book/');

/**
 * Booking page (D84): for direct visits and shared /book/ links. Book a Table buttons go
 * straight to the restaurant's Hospres booking page in a new tab; this page offers the same
 * button, plus the phone number and email for guests who would rather call or write.
 * D116: a glass card in a warm pool of candlelight; its lines arrive in turn. D120: the
 * opening times in full words and the closed days, as on Home.
 */
export default function BookPage() {
  const { contact, copy } = site;
  return (
    <div className={styles.bookStage} data-meets-footer="">
      {/* A warm pool of candlelight on the wall behind the card (D116). */}
      <span className={styles.bookGlow} aria-hidden="true" />
      <div className={`container ${styles.bookWrap}`}>
        <div className={`${styles.bookCard} ${styles.bookIn}`}>
          <p className={`label ${styles.bookEyebrow}`}>{site.name}</p>
          <h1 className={styles.bookTitle}>Book a Table</h1>
          <p className={styles.bookNote}>{copy.bookingNote}</p>
          <OpeningTimes className={styles.bookClosed} />
          <p>
            <BookButton label="Book online" className={styles.bookSheen} />
          </p>
          <p className={styles.bookOr}>
            Or call us on <a href={`tel:${contact.phoneE164}`}>{contact.phone}</a>, or email{' '}
            <a href={`mailto:${contact.email}`}>{contact.email}</a>.
          </p>
        </div>
      </div>
    </div>
  );
}
