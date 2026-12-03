/**
 * Home sections 2–6 (PAGES.md Home). Server Components: static HTML that reads in full
 * without JS. Motion is declared with `data-effect` and run by MotionScope (D33).
 */
import type { CSSProperties } from 'react';
import Link from 'next/link';
import { BookButton } from '@/components/global/BookButton';
import buttons from '@/components/global/BookButton.module.css';
import { OpeningTimes } from '@/components/global/OpeningTimes';
import { JumpLink } from '@/components/shared/JumpLink';
import { Picture } from '@/components/shared/Picture';
import { VenuePhoto } from '@/components/shared/VenuePhoto';
import { desserts, imageFor, menu, site, venue, venuePhoto, wine } from '@/content';
import type { ManifestEntry } from '@/content/schemas';
import styles from './HomeSections.module.css';
import { PhotoReel } from '@/components/shared/PhotoReel';

/* ---- 3. Venue: the photos as a reel, with one click to the Venue page or the press */

/**
 * Client meeting, 2026-12-01 (D121): the four photos side by side to move through (a reel
 * on laptops, the approved swipe row on phones), plain rectangles with no shaped frames,
 * and two ways on: "Step inside" opens the Venue page, "Press" glides to the press pages
 * just below. Replaces the pinned stair descent.
 */
export function VenueSection() {
  const slides = venue.descent.images.map((img) => (
    <VenuePhoto key={img.src ?? img.alt} image={img} sizes="(min-width: 48em) 72vw, 80vw" fill />
  ));
  return (
    <section className={styles.venue} aria-labelledby="home-venue">
      <div className={`container ${styles.venueHead}`}>
        <h2 id="home-venue" className={styles.heading}>
          Venue
        </h2>
        <div className={styles.venueLinks}>
          <Link
            href="/venue/"
            className={`${buttons.button} ${buttons.outline} ${styles.venueLink}`}
          >
            Step inside <span aria-hidden="true">→</span>
          </Link>
          <JumpLink
            to="home-press"
            className={`${buttons.button} ${buttons.outline} ${styles.venueLink}`}
          >
            Press <span aria-hidden="true">↓</span>
          </JumpLink>
        </div>
      </div>
      <PhotoReel slides={slides} label="Venue photos" />
    </section>
  );
}

/* ---- 4. Menu: a strip of courses, each opening its part of the Menu page */

interface Course {
  id: string;
  nameIt: string;
  nameEn: string;
  href: string;
  /** The dishes' names (Italian, as on the menu). */
  dishes: string[];
  image: ManifestEntry | undefined;
}

/** The food courses that have dishes with photos, then desserts and cheese together. */
function courses(): Course[] {
  const food = menu.sections
    .filter((s) => !('textOnly' in s && s.textOnly) && s.items.some((d) => d.image))
    .map((s) => ({
      id: s.id,
      nameIt: s.nameIt,
      nameEn: s.nameEn,
      href: `/menu/#group-${s.id}`,
      dishes: s.items.map((d) => d.name),
      image: imageFor(s.items.find((d) => d.image)!.id),
    }));
  const sweet = desserts.sections.flatMap((s) => s.items);
  const dessert: Course = {
    id: 'dessert',
    nameIt: desserts.sections.map((s) => s.nameIt).join(' & '),
    nameEn: desserts.sections.map((s) => s.nameEn).join(' & '),
    href: '/menu/#dessert',
    dishes: sweet.map((d) => d.name),
    image: imageFor(sweet.find((d) => d.image)!.id),
  };
  return [...food, dessert];
}

/** How many dish names a panel shows before "and more". */
const SHOWN = 3;

/**
 * Home: the menu as a strip of courses (user, 2026-11-18, replaces the tag line of D72).
 * Each course is a tall photo panel that opens on its own part of the Menu page; on a
 * laptop the panel under the pointer (or focus) widens and shows its first dishes, on a
 * phone the panels are a swipe row with the dishes shown. A taste of the Menu page, not a
 * copy of it: no prices, no allergens, no full lists.
 */
/** Sets the Italian word in the copy ('Sapori') apart, without changing the text. */
function withSapori(text: string) {
  return text.split(/('Sapori')/).map((part, i) =>
    part === "'Sapori'" ? (
      <em key={i} className={styles.saporiWord}>
        {part}
      </em>
    ) : (
      part
    ),
  );
}

export function MenuCourses() {
  const list = courses();
  return (
    <section className={styles.section} aria-labelledby="home-menu">
      <div className={`container ${styles.coursesHead}`}>
        <h2 id="home-menu" className={styles.heading}>
          Menu
        </h2>
        <Link href="/menu/" className={styles.textLink}>
          See the full menu <span aria-hidden="true">→</span>
        </Link>
      </div>
      {/* The client's words on their cooking (D117): the two paragraphs that followed the
          simplicity line in the old Philosophy section. */}
      <div className={`container ${styles.sapori}`} data-rise="">
        {site.copy.philosophyFull.slice(1).map((text) => (
          <p key={text}>{withSapori(text)}</p>
        ))}
      </div>
      <ul className={`container ${styles.courses}`}>
        {list.map((c) => (
          <li key={c.id} className={styles.course}>
            <Link href={c.href} className={styles.courseLink}>
              {c.image ? (
                <Picture
                  image={c.image}
                  alt=""
                  sizes="(min-width: 64em) 45vw, (min-width: 48em) 40vw, 80vw"
                  className={styles.coursePhoto}
                />
              ) : null}
              <span className={styles.courseText}>
                <span className={styles.courseName}>{c.nameIt}</span>
                <span className={`label ${styles.courseIt}`}>{c.nameEn}</span>
                <span className={styles.courseDishes}>
                  {c.dishes.slice(0, SHOWN).map((d, i) => (
                    <span key={d} style={{ '--i': i } as CSSProperties}>
                      {d}
                    </span>
                  ))}
                  <span className="label" style={{ '--i': SHOWN } as CSSProperties}>
                    {c.dishes.length} dishes
                  </span>
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ---- 5. Wine list: the barrel wall, what the list holds, and one way in */

/**
 * Client meeting, 2026-12-01 (D122): the rack of wine cards and their notes is gone (the
 * full list already has them). What stays: the barrel wall, the heading, the list's own
 * groups as a quiet line (from wine.json, so never out of date), and one button that opens
 * the Wine tab of the Menu page.
 */
export function WineList() {
  const title = `${wine.tab.label} list`;
  const photo = venuePhoto(venue.home.wine);
  const groups = wine.groups.map((g) => ({ id: g.id, name: g.name, count: g.wines.length }));
  return (
    <section className={styles.cellar} aria-labelledby="home-wine">
      {photo ? (
        <div className={styles.cellarPhoto}>
          <Picture image={photo} alt={venue.home.wine.alt} sizes="(min-width: 64em) 60vw, 100vw" />
        </div>
      ) : null}
      <div className={`container ${styles.cellarInner}`}>
        <h2 id="home-wine" className={styles.heading} data-effect="reveal-lines">
          {title}
        </h2>
        <ul className={styles.wineGroups} data-rise="">
          {groups.map((g) => (
            <li key={g.id}>
              <span className={styles.wineGroupName}>{g.name}</span>
              <span className={styles.wineGroupCount}>{g.count} wines</span>
            </li>
          ))}
        </ul>
        <Link
          href={`/menu/#${wine.tab.id}`}
          className={`${buttons.button} ${buttons.outline} ${styles.wineButton}`}
        >
          See the full {wine.tab.label.toLowerCase()} list <span aria-hidden="true">→</span>
        </Link>
      </div>
    </section>
  );
}

/* ---- 6. Booking band: a set table, and a card framed like a place card */

export function BookingBand() {
  return (
    <section className={styles.band} aria-labelledby="home-book" data-meets-footer="">
      <div className={styles.bandMedia} data-effect="slow-zoom">
        <VenuePhoto image={venue.home.booking} sizes="100vw" fill />
      </div>
      <div className={`container ${styles.bandInner}`}>
        {/* data-section: the hero's "Opening times" button lands on this card, not the photo above. */}
        <div className={styles.bandCard} data-section="">
          <h2 id="home-book" className={styles.bandHeading} data-effect="reveal-lines">
            Reserve your table
          </h2>
          <p className={styles.bandNote}>{site.copy.bookingNote}</p>
          <OpeningTimes id="opening-times" className={styles.bandHours} />
          <BookButton />
        </div>
      </div>
    </section>
  );
}
