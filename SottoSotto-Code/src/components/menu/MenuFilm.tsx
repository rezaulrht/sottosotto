import type { CSSProperties } from 'react';
import { Picture } from '@/components/shared/Picture';
import type { ManifestEntry } from '@/content/schemas';
import styles from './MenuFilm.module.css';

/*
 * The film behind the Menu page's opening: the four specials (client meeting 2026-12-01,
 * M1; D127), one after another. Each photo arrives in a crossfade and moves the whole time it
 * is seen (push in, pan, pull back), on every screen size: CSS layers moved by the compositor
 * (transform and opacity only), so it stays smooth at any size and needs no JS. Replaces the
 * dish-photo video (D106, D107). Darker in the middle where the words are, fading into the
 * page at its foot. No pause button (D106): it is atmosphere, never the content. Reduced
 * motion: the first special, still.
 */

export interface Still {
  image: ManifestEntry;
  /** The camera move: push in, pull back, pan left or right. */
  move: 'in' | 'out' | 'left' | 'right';
}

export function MenuFilm({ stills }: { stills: Still[] }) {
  return (
    <div className={styles.film} aria-hidden="true">
      <div className={styles.stills} style={{ '--count': stills.length } as CSSProperties}>
        {stills.map((still, i) => (
          <div
            key={still.image.source}
            className={styles.still}
            data-move={still.move}
            style={{ '--i': i } as CSSProperties}
          >
            <Picture image={still.image} alt="" sizes="100vw" priority={i === 0} />
          </div>
        ))}
      </div>
    </div>
  );
}
