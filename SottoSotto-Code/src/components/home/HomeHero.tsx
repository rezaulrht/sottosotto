import buttons from '@/components/global/BookButton.module.css';
import { JumpLink } from '@/components/shared/JumpLink';
import { site, videoFor } from '@/content';
import { VideoBackground } from './VideoBackground';
import styles from './HomeHero.module.css';

/**
 * Home §1 (PAGES.md): full-screen muted loop under a dark overlay and grain, the name,
 * "Italian Restaurant in Bath", the Roman Baths line and one "Opening times" button (client
 * meeting 2026-12-01, D120). The button glides to the opening times in "Reserve your table"
 * (`#opening-times`), where the days, the times and the closed days are spelled out. The
 * live "Open today" chip and "See the menu" are gone (Menu is in the header); booking stays
 * the header's gold button (D89).
 */
export function HomeHero() {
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
          <JumpLink
            to="opening-times"
            className={`${buttons.button} ${buttons.outline} ${styles.timesButton}`}
          >
            Opening times <span aria-hidden="true">↓</span>
          </JumpLink>
        </div>
      </div>
    </section>
  );
}
