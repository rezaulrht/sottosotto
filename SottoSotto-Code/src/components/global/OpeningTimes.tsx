import { CalendarXIcon, ClockIcon } from '@phosphor-icons/react/dist/ssr';
import { site } from '@/content';
import { openingTimes } from '@/lib/hours';
import styles from './OpeningTimes.module.css';

interface Props {
  /** Anchor for links to this block, e.g. "opening-times" (the Home hero's button). */
  id?: string;
  className?: string;
}

/**
 * The opening times in full words, then the closed days set apart (client meeting,
 * 2026-12-01, D120): "We are open from Tuesday to Saturday / 12 pm to 2 pm and 5 pm to
 * 10 pm", then "We are closed on Mondays and Sundays, Christmas Day and from 1st to 14th
 * January". A tourist once came in January, found the door shut and left a bad review.
 * One typeface throughout (Spectral, with its small caps for the label; user). Built from
 * `site.json` at build time, so it is true without JS and changes with the data. Shown in
 * Home's "Reserve your table" and on the Book page.
 */
export function OpeningTimes({ id, className }: Props) {
  const rows = openingTimes(site.hours.weekly);
  return (
    <div
      id={id}
      className={[styles.block, className].filter(Boolean).join(' ')}
      data-opening-times=""
    >
      <p className={styles.eyebrow}>
        <ClockIcon className={styles.icon} weight="light" aria-hidden="true" />
        Opening times
      </p>
      {rows.map((row) => (
        <div key={row.days} className={styles.row}>
          <p className={styles.days}>We are open from {row.days}</p>
          <p className={styles.times}>{row.sessions}</p>
        </div>
      ))}
      <p className={styles.closed}>
        <CalendarXIcon className={styles.icon} weight="light" aria-hidden="true" />
        <span>{site.hours.closedNote.text}</span>
      </p>
    </div>
  );
}
