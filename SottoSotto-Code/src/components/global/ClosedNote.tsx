import { CalendarXIcon } from '@phosphor-icons/react/dist/ssr';
import { site } from '@/content';
import styles from './ClosedNote.module.css';

/**
 * The current site's line on closed days (D117): "We are closed on Mondays and Sundays,
 * Christmas Day & from 1st - 14th January", from site.json, with a small calendar mark.
 * Shown on Find Us, Book and Home's booking band (not the footer or phone menu, user).
 */
export function ClosedNote({ className }: { className?: string }) {
  return (
    <p className={[styles.note, className].filter(Boolean).join(' ')}>
      <CalendarXIcon className={styles.icon} weight="light" aria-hidden="true" />
      <span>{site.hours.closedNote.text}</span>
    </p>
  );
}
