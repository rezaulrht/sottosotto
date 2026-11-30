import Link from 'next/link';
import buttons from '@/components/global/BookButton.module.css';
import { HoursChip } from '@/components/global/HoursChip';
import { site, videoFor } from '@/content';
import { VideoBackground } from './VideoBackground';
import styles from './HomeHero.module.css';

interface Props {
  /** The chip's no-JS text, e.g. "Tue–Sat · 12–2 & 5–10". */
  hoursSummary: string;
}

/**
 * Home §1 (PAGES.md): full-screen muted loop under a dark overlay and grain, the name and
 * "Italian Restaurant in Bath", a quiet "See the menu" button and the live hours chip.
 * Booking is the header's gold button alone on this screen (D89): the hero's own Book a
 * Table and the rotating badge made three. Phones held upright (D91) show only the name, the
 * tagline and the hours over the 9:16 film; the Roman Baths line opens Philosophy instead.
 */
export function HomeHero({ hoursSummary }: Props) {
  const video = videoFor(site.media.heroVideo.src);
  const portrait = videoFor(site.media.heroVideo.portrait ?? null);
  return (
    <section className={styles.hero} aria-labelledby="home-title" data-hero="">
      {video ? <VideoBackground video={video} portrait={portrait} /> : null}
      <div className={`container ${styles.content}`}>
        <h1 id="home-title" className={styles.name}>
          {site.name}
        </h1>
        <p className={styles.tagline}>{site.tagline}</p>
        <p className={styles.intro}>{site.copy.homeIntro}</p>
        <div className={styles.actions}>
          <Link href="/menu/" className={`${buttons.button} ${buttons.outline} ${styles.menuLink}`}>
            See the menu
          </Link>
          <HoursChip hours={site.hours} summary={hoursSummary} />
        </div>
      </div>
    </section>
  );
}
