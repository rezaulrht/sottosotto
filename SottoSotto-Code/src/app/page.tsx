import { HomeHero } from '@/components/home/HomeHero';
import { BookingBand, MenuCourses, VenueSection, WineList } from '@/components/home/HomeSections';
import { PressSection } from '@/components/home/PressSection';
import { SectionIndex } from '@/components/shared/section-nav/SectionIndex';
import { pageMetadata, site } from '@/content';
import { siteUrl } from '@/lib/env';
import { restaurantJsonLd, serialiseJsonLd } from '@/lib/jsonld';
import { homeSections } from '@/lib/sections';
import { MotionScope } from '@/motion/MotionScope';

export const metadata = pageMetadata('home', '/');

/** Home (PAGES.md: hero, venue, press, menu, wine, booking; the footer comes from the layout). */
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
      <HomeHero />
      <VenueSection />
      <PressSection />
      <MenuCourses />
      <WineList />
      <BookingBand />
    </MotionScope>
  );
}
