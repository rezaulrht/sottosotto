import { BookButton } from '@/components/global/BookButton';
import { pageMetadata, site } from '@/content';
import styles from '../pages.module.css';

export const metadata = pageMetadata('book', '/book/');

/**
 * Booking page (D84): for direct visits and shared /book/ links. Book a Table buttons go
 * straight to the restaurant's Hospres booking page in a new tab; this page offers the same
 * button, plus the phone number and email for guests who would rather call or write.
 */
export default function BookPage() {
  const { contact, copy } = site;
  return (
    <div className={`container ${styles.page} ${styles.bookIn}`}>
      <h1 className={styles.title}>Book a Table</h1>
      <p className={styles.lead}>{copy.bookingNote}</p>
      <p>
        <BookButton label="Book online" className={styles.bookSheen} />
      </p>
      <p className={styles.lead}>
        Or call us on <a href={`tel:${contact.phoneE164}`}>{contact.phone}</a>, or email{' '}
        <a href={`mailto:${contact.email}`}>{contact.email}</a>.
      </p>
    </div>
  );
}
