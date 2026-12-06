import type { CSSProperties } from 'react';
import { BookButton } from '@/components/global/BookButton';
import { Picture } from '@/components/shared/Picture';
import { PhotoReel } from '@/components/shared/PhotoReel';
import { SectionIndex } from '@/components/shared/section-nav/SectionIndex';
import { VenuePhoto } from '@/components/shared/VenuePhoto';
import { pageMetadata, venue, venuePhoto } from '@/content';
import { siteEnv } from '@/lib/env';
import type { SectionLink } from '@/lib/sections';
import { MotionScope } from '@/motion/MotionScope';
import styles from './venue.module.css';

export const metadata = pageMetadata('venue', '/venue/');

/**
 * Venue (PAGES.md Venue, D77, reworked after the client meeting, D124): a walk from the
 * street down into the vault, in the client's own photos only. North Parade, the restaurant
 * under it; the stairs (the stone takes over, the line arrives, the entrance rises); then Our
 * Restaurant, every photo in one reel that moves by itself; then "See it for yourself".
 * Plain rectangles throughout: no arches, rounds or plaques (client). Scroll motion is CSS
 * only; without it (reduced motion, older browsers) every part reads as a plain page.
 */
export default function VenuePage() {
  const { opening, setting, stairs, restaurant, wall, bookingPrompt } = venue;
  // The street fact needs verification (Q33): shown in dev/staging only; a production
  // build cannot run while it is flagged.
  const showFact = !setting.fact.needsVerification || siteEnv() !== 'production';
  // Asif's street and road photos (V5); until they come, a marked placeholder holds each
  // place (D125).
  const street = stairs.image ? venuePhoto(stairs.image) : null;
  const streetCredit = stairs.image?.credit;
  const stone = venuePhoto(wall.texture);
  // "Leave the street, take the stairs, and step inside." → one line per step.
  const steps = setting.close.split(/(?<=,)\s+/);
  // The section index (D86): the same parts as the page.
  const sections: SectionLink[] = [
    { id: 'venue-title', label: 'The Venue' },
    { id: 'venue-street', label: setting.heading },
    { id: 'venue-restaurant', label: restaurant.heading },
    { id: 'venue-book', label: 'Book a table' },
  ];
  return (
    <MotionScope>
      <SectionIndex sections={sections} />
      {/* 1. Opening */}
      <section className={styles.opening} aria-labelledby="venue-title">
        <div className={styles.openingMedia} data-effect="slow-zoom">
          <VenuePhoto image={opening.image} sizes="100vw" fill priority />
        </div>
        <div className={`container ${styles.openingText}`}>
          <h1 id="venue-title" className={styles.display}>
            The Venue
          </h1>
        </div>
      </section>

      {/* 2. Street level: North Parade, the restaurant under it, beside Asif's street photo
          (a marked placeholder until it comes, D125). */}
      <section
        className={`${styles.street} ${setting.image ? '' : styles.streetWords}`}
        aria-labelledby="venue-street"
      >
        <div className={`container ${styles.streetGrid}`}>
          {setting.image ? (
            <div className={styles.streetPhoto} data-effect="image-unmask">
              <VenuePhoto
                image={setting.image}
                sizes="(min-width: 64em) 58vw, 100vw"
                ratio="3 / 2"
              />
            </div>
          ) : null}
          <div className={styles.streetText} data-rise="">
            <h2 id="venue-street" className={styles.heading}>
              {setting.heading}
            </h2>
            <p className={styles.lead}>{setting.lead}</p>
          </div>
          {showFact ? (
            <p className={styles.pull} data-needs-verification="">
              {setting.fact.text}
            </p>
          ) : null}
        </div>
      </section>

      {/* 3. The stairs: the street closes overhead as you go down, and the door rises (CSS scroll timeline). */}
      <div className={styles.stairs} data-venue-stairs="" data-index-quiet="">
        <div className={styles.stairsStage}>
          {stone ? (
            <div className={styles.stairsStone} aria-hidden="true">
              <Picture image={stone} alt="" sizes="100vw" />
            </div>
          ) : null}
          <div className={styles.stairsSteps} aria-hidden="true" />
          {street ? (
            <div className={styles.stairsStreet} aria-hidden="true">
              <Picture image={street} alt="" sizes="100vw" />
            </div>
          ) : stairs.image ? (
            // The road photo's place, kept for Asif's photo (D125).
            <div
              className={`${styles.stairsStreet} ${styles.streetToCome}`}
              aria-hidden="true"
              data-placeholder=""
            >
              <span>Photo to come: {stairs.image.alt.toLowerCase()}</span>
            </div>
          ) : null}
          {streetCredit ? (
            <p className={styles.stairsCredit}>
              Photo:{' '}
              <a href={streetCredit.sourceUrl} rel="noopener">
                {streetCredit.author}
              </a>
              ,{' '}
              <a href={streetCredit.licenseUrl} rel="noopener license">
                {streetCredit.license}
              </a>
              , via Wikimedia Commons
            </p>
          ) : null}
          <div className={`container ${styles.stairsRow}`}>
            <p className={styles.stairsLine}>
              {steps.map((step, i) => (
                <span key={step} style={{ '--i': i } as CSSProperties}>
                  {step}{' '}
                </span>
              ))}
            </p>
            {/* The entrance at the foot of the stairs (D96): on laptops it rises into view
                beside the line, a plain rectangle (D124). On phones it opens full screen
                first, then dims for the line to land on it (D125). */}
            <div className={styles.stairsDoor} data-venue-door="">
              <div className={styles.door}>
                <VenuePhoto image={stairs.entrance} sizes="(min-width: 48em) 30rem, 100vw" fill />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* The vault: the stone wall stays behind everything below. */}
      {/* Meets the footer (D98): no gap, and the stone fades into it. */}
      <div className={styles.vault} data-meets-footer="">
        {stone ? (
          <div className={styles.vaultStone} aria-hidden="true">
            <Picture image={stone} alt="" sizes="100vw" />
          </div>
        ) : null}

        {/* 4. Our Restaurant (D124): every photo, one reel, no names; it moves on by itself
            every five seconds while nobody is using it. */}
        <section className={styles.restaurant} aria-labelledby="venue-restaurant">
          <div className="container">
            <h2 id="venue-restaurant" className={styles.heading} data-effect="reveal-lines">
              {restaurant.heading}
            </h2>
          </div>
          <div data-venue-reel="">
            <PhotoReel
              label={`${restaurant.heading}: photos`}
              autoplay={5000}
              slides={restaurant.images.map((img) => (
                <VenuePhoto
                  key={img.src}
                  image={img}
                  sizes="(min-width: 48em) min(72vw, 68rem), 80vw"
                  fill
                />
              ))}
            />
          </div>
        </section>

        {/* 5. Booking prompt */}
        <section className={styles.book} aria-labelledby="venue-book">
          <div className={`container ${styles.bookPrompt}`} data-rise="">
            <h2 id="venue-book" className={styles.heading}>
              {bookingPrompt.heading}
            </h2>
            <BookButton label={bookingPrompt.button} />
          </div>
        </section>
      </div>
    </MotionScope>
  );
}
