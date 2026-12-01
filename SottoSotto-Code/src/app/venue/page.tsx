import type { CSSProperties } from 'react';
import { BookButton } from '@/components/global/BookButton';
import { Picture } from '@/components/shared/Picture';
import { SectionIndex } from '@/components/shared/section-nav/SectionIndex';
import { VenuePhoto } from '@/components/shared/VenuePhoto';
import { pageMetadata, venue, venuePhoto } from '@/content';
import { isDemo, siteEnv } from '@/lib/env';
import type { SectionLink } from '@/lib/sections';
import { MotionScope } from '@/motion/MotionScope';
import styles from './venue.module.css';

export const metadata = pageMetadata('venue', '/venue/');

type Room = (typeof venue.wall.rooms)[number];
type RoomImage = Room['images'][number];

const RATIO: Record<RoomImage['shape'], string> = {
  arch: '3 / 4',
  round: '1 / 1',
  plaque: '2 / 1',
};

/** One photo in its niche: an arch (the vault's own curve), a round frame or a plaque. */
function Niche({ img, sizes }: { img: RoomImage; sizes: string }) {
  return (
    <VenuePhoto
      image={img}
      sizes={sizes}
      ratio={RATIO[img.shape]}
      className={`${styles.niche} ${styles[`niche-${img.shape}`]}`}
      frameClassName={styles[img.shape]}
      rise
    />
  );
}

/** Large niches side by side; a swipe row on phones (so reachable by keyboard too). */
function NicheRow({ images, label }: { images: RoomImage[]; label: string }) {
  return (
    <div
      className={styles.row}
      style={{ '--count': images.length } as CSSProperties}
      tabIndex={0}
      role="region"
      aria-label={label}
    >
      {images.map((img) => (
        <Niche key={img.src} img={img} sizes="(min-width: 64em) 32vw, 78vw" />
      ))}
    </div>
  );
}

/**
 * A room (D94). hall: the first photo in one wide window shaped like the vault, which opens
 * as it scrolls into view, then the rest in a row of large niches. row: niches only.
 * stonework: the carvings at size, each in the shape that suits it.
 */
function RoomChapter({ room }: { room: Room }) {
  const [first, ...rest] = room.images;
  const headingId = `room-${room.id}`;
  return (
    <section className={styles.room} aria-labelledby={headingId} data-venue-room={room.layout}>
      <div className="container">
        <h3 id={headingId} className={styles.roomHeading} data-rise="">
          {room.heading}
        </h3>
        {room.layout === 'hall' && first ? (
          <>
            <div className={styles.hall} data-venue-hall="">
              <VenuePhoto image={first} sizes="(min-width: 80em) 1200px, 94vw" fill />
            </div>
            {rest.length ? <NicheRow images={rest} label={`${room.heading}: photos`} /> : null}
          </>
        ) : room.layout === 'row' ? (
          <NicheRow images={room.images} label={`${room.heading}: photos`} />
        ) : (
          <div className={styles.stonework}>
            {room.images.map((img) => (
              <Niche
                key={img.src}
                img={img}
                sizes={
                  img.shape === 'plaque'
                    ? '(min-width: 64em) 60vw, 94vw'
                    : '(min-width: 64em) 34vw, 94vw'
                }
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

/**
 * Venue (PAGES.md Venue, D77): a walk from the street down into the vault, in the client's
 * own photos (D76). Street level on North Parade; scrolling takes the stairs (the street
 * closes overhead, the stone takes over); below, Our story and the rooms, each a chapter of
 * large niches set into the stone wall (D94). Scroll motion is CSS only; without it (reduced motion, older
 * browsers) every part reads as a plain, static page. "Our story" is from the press pages (D97).
 */
export default function VenuePage() {
  const { opening, setting, stairs, story, wall, bookingPrompt } = venue;
  // The street fact needs verification (Q33): shown in dev/staging only; a production
  // build cannot run while it is flagged.
  const showFact = !setting.fact.needsVerification || siteEnv() !== 'production';
  const showStory = !(story.mock && isDemo());
  const street = venuePhoto(stairs.image);
  const streetCredit = stairs.image.credit;
  const stone = venuePhoto(wall.texture);
  // "Leave the street, take the stairs, and step inside." → one line per step.
  const steps = setting.close.split(/(?<=,)\s+/);
  // The section index (D86): the same parts as the page, Our story only while it is shown.
  const sections: SectionLink[] = [
    { id: 'venue-title', label: 'The Venue' },
    { id: 'venue-street', label: setting.heading },
    ...(showStory ? [{ id: 'venue-story', label: story.heading }] : []),
    { id: 'venue-rooms', label: 'The rooms' },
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

      {/* 2. Street level */}
      <section className={styles.street} aria-labelledby="venue-street">
        <div className={`container ${styles.streetGrid}`}>
          <div className={styles.streetPhoto} data-effect="image-unmask">
            <VenuePhoto image={setting.image} sizes="(min-width: 64em) 58vw, 100vw" ratio="3 / 2" />
          </div>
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
      <div className={styles.stairs} data-venue-stairs="">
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
            {/* The door at the foot of the stairs (D96): it rises into view as you go down. */}
            <div className={styles.stairsDoor} data-venue-door="">
              <VenuePhoto
                image={stairs.entrance}
                sizes="(min-width: 48em) 24rem, 60vw"
                ratio="4 / 5"
                className={`${styles.niche} ${styles['niche-arch']}`}
                frameClassName={styles.arch}
              />
            </div>
          </div>
        </div>
      </div>

      {/* 4. The vault: the stone wall stays behind everything below. */}
      {/* Meets the footer (D98): no gap, and the stone fades into it. */}
      <div className={styles.vault} data-meets-footer="">
        {stone ? (
          <div className={styles.vaultStone} aria-hidden="true">
            <Picture image={stone} alt="" sizes="100vw" />
          </div>
        ) : null}

        {/* 4a. Our story, from the press pages the client sent (D97); left out of the demo only if mock (D83). */}
        {showStory ? (
          <section className={styles.story} aria-labelledby="venue-story">
            <div className={`container ${styles.storyGrid}`}>
              <VenuePhoto
                image={story.image}
                sizes="(min-width: 64em) 30vw, 70vw"
                ratio="3 / 4"
                className={`${styles.niche} ${styles.storyNiche}`}
                frameClassName={styles.arch}
                rise
              />
              <div className={styles.storyText} data-rise="">
                <h2 id="venue-story" className={styles.heading}>
                  {story.heading}
                </h2>
                {story.paragraphs.map((text, i) => (
                  <p key={i} className={i === 0 ? styles.lead : styles.body}>
                    {text}
                  </p>
                ))}
                {story.quote ? (
                  <figure className={styles.storyQuote}>
                    <blockquote>
                      {/* Drawn in word by word as it is read (D116); screen readers get
                          the sentence once. */}
                      <p data-effect="word-reveal">{story.quote.text}</p>
                    </blockquote>
                    <figcaption>
                      {story.quote.by}, to {story.quote.source}
                    </figcaption>
                  </figure>
                ) : null}
              </div>
            </div>
          </section>
        ) : null}

        {/* 4b. The rooms, set into the wall */}
        <section className={styles.wall} aria-labelledby="venue-rooms">
          <div className="container">
            <h2 id="venue-rooms" className={styles.heading} data-effect="reveal-lines">
              The rooms
            </h2>
          </div>
          <div data-venue-wall="">
            {wall.rooms.map((room) => (
              <RoomChapter key={room.id} room={room} />
            ))}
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
