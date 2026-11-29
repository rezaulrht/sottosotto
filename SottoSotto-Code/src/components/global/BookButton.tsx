import { site } from '@/content';
import styles from './BookButton.module.css';

interface Props {
  label?: string;
  variant?: 'solid' | 'outline';
  className?: string;
}

/**
 * Book a Table (D84). Opens the restaurant's Hospres booking page in a new tab. Works
 * without JS. `data-booking` marks every booking link (press feedback styles, tests).
 */
export function BookButton({ label = 'Book a Table', variant = 'solid', className }: Props) {
  return (
    <a
      href={site.booking.url}
      target="_blank"
      rel="noopener noreferrer"
      data-booking=""
      className={[styles.button, styles[variant], className].filter(Boolean).join(' ')}
    >
      {label}
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}
