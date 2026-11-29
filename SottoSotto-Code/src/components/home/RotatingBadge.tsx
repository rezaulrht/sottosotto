import { site } from '@/content';
import styles from './RotatingBadge.module.css';

interface Props {
  /** Text repeated around the ring. */
  text?: string;
}

const R = 46;
const CIRCUMFERENCE = 2 * Math.PI * R;

/**
 * Slowly rotating circular "Book a table" badge (PAGES.md Home §1). Opens the Hospres
 * booking page in a new tab, like every Book a Table button (D84). Rotation is CSS only, off under
 * reduced motion, and stops with the hero's pause button.
 */
export function RotatingBadge({ text = 'Book a table' }: Props) {
  return (
    <a
      href={site.booking.url}
      target="_blank"
      rel="noopener noreferrer"
      data-booking=""
      className={styles.badge}
    >
      <svg viewBox="0 0 120 120" aria-hidden="true" className={styles.ring}>
        <defs>
          <path
            id="badge-ring"
            d={`M60,60 m-${R},0 a${R},${R} 0 1,1 ${R * 2},0 a${R},${R} 0 1,1 -${R * 2},0`}
          />
        </defs>
        <text className={styles.text}>
          <textPath href="#badge-ring" textLength={CIRCUMFERENCE - 4} lengthAdjust="spacing">
            {`${text} · ${text} · `}
          </textPath>
        </text>
      </svg>
      {/* The grapes from the logo (D82): the restaurant's own mark at the centre of the ring. */}
      {/* eslint-disable-next-line @next/next/no-img-element -- static export, tiny PNG */}
      <img
        src="/brand/sotto-sotto-grapes.png"
        alt=""
        width={48}
        height={36}
        className={styles.mark}
      />
      <span className="sr-only">Book a Table (opens in a new tab)</span>
    </a>
  );
}
