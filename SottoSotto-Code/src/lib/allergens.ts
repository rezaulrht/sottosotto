/**
 * An item's allergens (PAGES.md "Allergens", D20, D21, D100).
 *
 * - Only the client's data is shown: `allergenSource` must be "client". Estimated values
 *   (Q29) and missing data (`allergens: null`) show nothing — never "none".
 * - Names are ordered as in allergens.json `categories`.
 * - An empty set means the client's form lists none of their allergens for the item: on the
 *   Menu page it gets no red line (D100). The /lab/ prototypes still word it (DishCard).
 */
export interface AllergenEntry {
  name: string;
  canBeOmitted: boolean;
}

export interface AllergenItem {
  allergens: AllergenEntry[] | null;
  allergenSource: 'client' | 'estimated' | null;
  allergenVariants?: Array<{ label: string; allergens: AllergenEntry[] }>;
}

export interface AllergenSet {
  /** Variant label, e.g. "Gelato"; null for a single set. */
  label: string | null;
  contains: string[];
  canBeOmitted: string[];
}

export function allergenSets(
  item: AllergenItem,
  categories: readonly string[],
): AllergenSet[] | null {
  if (item.allergenSource !== 'client') return null;
  const order = (names: string[]) =>
    names.sort((a, b) => categories.indexOf(a) - categories.indexOf(b));
  const toSet = (label: string | null, list: AllergenEntry[]): AllergenSet => ({
    label,
    contains: order(list.filter((a) => !a.canBeOmitted).map((a) => a.name)),
    canBeOmitted: order(list.filter((a) => a.canBeOmitted).map((a) => a.name)),
  });
  if (item.allergenVariants) return item.allergenVariants.map((v) => toSet(v.label, v.allergens));
  if (item.allergens === null) return null;
  return [toSet(null, item.allergens)];
}

export function isEmptySet(set: AllergenSet): boolean {
  return set.contains.length === 0 && set.canBeOmitted.length === 0;
}

/** One red line under an item while its allergen is picked (D100). */
export interface AllergenNote {
  /** The client's category, exactly as in allergens.json. */
  name: string;
  /** Stable id for the category, used in data attributes. */
  slug: string;
  text: string;
}

export function allergenSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

/**
 * Every red line an item can show, one per allergen (per variant for Gelato / Sorbetto), in
 * the client's category order. `null` when the item has no client data (no data, or the
 * team's estimate): the page then shows "please ask staff", never "none".
 * Wording: "x" on the client's form is "cannot be made without", "x*" is "can be made without".
 */
export function allergenNotes(
  item: AllergenItem,
  categories: readonly string[],
  labels: { contains: string; canBeOmitted: string; cannotBeOmitted: string },
): AllergenNote[] | null {
  const sets = allergenSets(item, categories);
  if (!sets) return null;
  const notes: AllergenNote[] = [];
  for (const name of categories) {
    for (const set of sets) {
      const omit = set.canBeOmitted.includes(name);
      if (!omit && !set.contains.includes(name)) continue;
      const lead = set.label ? `${set.label}: ${labels.contains.toLowerCase()}` : labels.contains;
      const how = omit ? labels.canBeOmitted : labels.cannotBeOmitted;
      notes.push({
        name,
        slug: allergenSlug(name),
        text: `${lead} ${name} · ${how.toLowerCase()}`,
      });
    }
  }
  return notes;
}
