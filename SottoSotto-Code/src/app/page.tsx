import { HomeHero } from '@/components/home/HomeHero';
import {
  BookingBand,
  MenuCourses,
  Philosophy,
  VenueDescent,
  WineList,
} from '@/components/home/HomeSections';
import { PressSection } from '@/components/home/PressSection';
import { SectionIndex } from '@/components/shared/section-nav/SectionIndex';
import { pageMetadata, site } from '@/content';
import { siteUrl } from '@/lib/env';
import { weeklySummary } from '@/lib/hours';
import { restaurantJsonLd, serialiseJsonLd } from '@/lib/jsonld';
import { homeSections } from '@/lib/sections';
import { MotionScope } from '@/motion/MotionScope';

export const metadata = pageMetadata('home', '/');

/** "Tue–Sat · 12–2 & 5–10": the chip's no-JS text, always true. */
function openDaysSummary(): string {
  return weeklySummary(site.hours.weekly)
    .filter((row) => row.sessions)
    .map((row) => `${row.days} · ${row.sessions}`)
    .join(', ');
}

/** Home (PAGES.md: hero, philosophy, venue, press, menu, wine, booking; the footer comes from the layout). */
export default function HomePage() {
  return (
    <MotionScope>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serialiseJsonLd(restaurantJsonLd({ ...site, website: siteUrl(site.website) })),
        }}
      />
      {/* First, not last: the booking band must stay the page's last child (it meets the footer). */}
      <SectionIndex sections={homeSections} />
      <HomeHero hoursSummary={openDaysSummary()} />
      <Philosophy />
      <VenueDescent />
      <PressSection />
      <MenuCourses />
      <WineList />
      <BookingBand hoursSummary={openDaysSummary()} />
    </MotionScope>
  );
}
