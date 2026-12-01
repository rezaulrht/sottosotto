import { allergens } from '@/content';
import { allergenNotes, type AllergenItem } from '@/lib/allergens';
import styles from './Allergens.module.css';

const LABELS = {
  contains: allergens.key.contains.label,
  canBeOmitted: allergens.key.canBeOmitted.label,
  cannotBeOmitted: allergens.key.cannotBeOmitted.label,
};

/**
 * The red lines under an item (D100). Every line is rendered, hidden; the picker shows the
 * ones for the allergens the guest picked. An item without the client's data shows "please
 * ask staff" while anything is picked (`askStaff`), never "none"; drinks leave that to one
 * note for the whole Wine tab, as most of them have no data.
 */
export function AllergenLines({
  item,
  askStaff = true,
}: {
  item: AllergenItem;
  askStaff?: boolean;
}) {
  const notes = allergenNotes(item, allergens.categories, LABELS);
  if (!notes) {
    return askStaff ? (
      <p className={styles.noData} data-allergen-nodata="">
        {allergens.picker.noData}
      </p>
    ) : null;
  }
  if (!notes.length) return null;
  return (
    <ul className={styles.lines}>
      {notes.map((n) => (
        <li key={n.text} data-allergen={n.slug} hidden>
          {n.text}
        </li>
      ))}
    </ul>
  );
}
