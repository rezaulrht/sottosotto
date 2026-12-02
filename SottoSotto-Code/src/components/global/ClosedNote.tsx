import { CalendarXIcon } from '@phosphor-icons/react/dist/ssr';
import { site } from '@/content';
import styles from './ClosedNote.module.css';

/**
 * The current site's line on closed days (D117), worded without dashes since D120: "We are
 * closed on Mondays and Sundays, Christmas Day and from 1st to 14th January", from
 * site.json, with a small calendar mark. Shown on Find Us; Home and Book show it inside
 * OpeningTimes (not the footer or phone menu, user).
 */
export function ClosedNote({ className }: { className?: string }) {
  return (
    <p className={[styles.note, className].filter(Boolean).join(' ')}>
      <CalendarXIcon className={styles.icon} weight="light" aria-hidden="true" />
      <span>{site.hours.closedNote.text}</span>
    </p>
  );
}
