/*
 * Section indexes (D86): each page lists its own major sections for the section index
 * (Home, Venue, Menu) or the section tabs (Find Us). `id` is the section's heading id (a
 * section is found by its aria-labelledby), so links work as plain `#id` anchors too.
 */

export interface SectionLink {
  id: string;
  label: string;
  /** Items in the same group sit together; a small gap separates groups (Menu page). */
  group?: string;
}

/**
 * The footer (hours, address, phone, email), the last entry of every page's index (D131).
 * Called "Info" for guests, not "Footer".
 */
export const INFO_LABEL = 'Info';
export const infoSection: SectionLink = { id: 'footer-info', label: INFO_LABEL };

/** Home (PAGES.md order). */
export const homeSections: SectionLink[] = [
  { id: 'home-title', label: 'Welcome' },
  { id: 'home-venue', label: 'Venue' },
  { id: 'home-press', label: 'Press' },
  { id: 'home-menu', label: 'Menu' },
  { id: 'home-wine', label: 'Wine' },
  { id: 'home-book', label: 'Book a table' },
];

interface Named {
  id: string;
  nameEn?: string;
  name?: string;
}

/** Menu: every course, dessert, wine and bar group, grouped under its tab. */
export function menuSections(
  food: Named[],
  dessert: Named[],
  wines: Named[],
  drinks: Named[],
): SectionLink[] {
  const label = (s: Named) => s.nameEn ?? s.name ?? s.id;
  return [
    ...food.map((s) => ({ id: `group-${s.id}`, label: label(s), group: 'menu' })),
    ...dessert.map((s) => ({ id: `group-${s.id}`, label: label(s), group: 'dessert' })),
    ...wines.map((s) => ({ id: `wine-${s.id}`, label: label(s), group: 'wine' })),
    ...drinks.map((s) => ({ id: `bar-${s.id}`, label: label(s), group: 'bar' })),
  ];
}
