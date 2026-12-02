import { AllergenEcho, AllergenPicker, AllergenSummary } from '@/components/menu/AllergenPicker';
import { AllergenLines } from '@/components/menu/AllergenLines';
import { CandleLight } from '@/components/menu/CandleLight';
import { DishPreview } from '@/components/menu/DishPreview';
import { MenuFilm, type Still } from '@/components/menu/MenuFilm';
import { DishViewer, type ViewerDish } from '@/components/menu/DishViewer';
import { SectionIndex } from '@/components/shared/section-nav/SectionIndex';
import { SectionTabs } from '@/components/shared/section-nav/SectionTabs';
import { Picture } from '@/components/shared/Picture';
import { allergens, desserts, imageFor, menu, pageMetadata, site, videoFor, wine } from '@/content';
import type { Dish, DishSection, DrinkSection } from '@/content/schemas';
import { formatPrice } from '@/lib/prices';
import { menuSections } from '@/lib/sections';
import type { CSSProperties } from 'react';
import styles from '../pages.module.css';

export const metadata = pageMetadata('menu', '/menu/');

/*
 * Menu (PAGES.md Menu, D100: the client's brief of 2026-12-01). A text menu in the printed
 * menu's order and words. Every dish, side, wine and bar row is a candle item (ARCHITECTURE
 * §7.5): lit under the pointer (laptop), in the middle of the screen (phone) or on focus.
 * Laptops (D102): dishes in two columns; hovering one shows its photo in a card over the
 * other column (DishPreview). Touch screens (D101): "See the dish" opens the viewer.
 * Allergens: the guest picks theirs once (AllergenPicker); every item with the client's data
 * that contains one gets a red line. No data and the team's estimates (Q29) never show as
 * "none": food says "please ask staff", the Wine tab says it once for all its drinks.
 */

function TagMarks({ tags }: { tags: Array<'v' | 'n'> }) {
  if (!tags.length) return null;
  return (
    <span className={styles.tags}>
      {tags.map((t) => (
        <abbr key={t} title={menu.tagLegend[t]}>
          {' '}
          ({t})
        </abbr>
      ))}
    </span>
  );
}

/** Shown once per food section: the (v)/(n) legend. */
function Legend() {
  return (
    <p className={styles.placeholderNote}>
      (v) {menu.tagLegend.v} · (n) {menu.tagLegend.n}
    </p>
  );
}

const CATEGORIES = [...allergens.categories];

/* White & Rosé and Red read like the paper list (client meeting 2026-12-01, D123): the first
   half down the left column, the rest down the right. Prosecco & Champagne and the bar stay
   row by row. */
const DOWN_THEN_ACROSS = new Set(['white-rose', 'red']);

function DishRow({ dish }: { dish: Dish }) {
  const image = dish.image ? imageFor(dish.id) : undefined;
  return (
    <li
      id={dish.id}
      className={`${styles.row} ${styles.dishRow}`}
      data-candle-item=""
      data-item={dish.id}
      data-photo={image ? '' : undefined}
    >
      <h4 className={styles.dishName}>
        {dish.name}
        <TagMarks tags={dish.tags} />
      </h4>
      <span className={styles.price}>{formatPrice(dish.price)}</span>
      {dish.description ? <p className={styles.rowDetail}>{dish.description}</p> : null}
      <AllergenLines item={dish} />
      {image ? (
        // Touch screens have no hover: the photo opens from here (D101).
        <button
          type="button"
          className={styles.viewDish}
          data-view-dish={dish.id}
          aria-haspopup="dialog"
        >
          <span className={styles.viewThumb} aria-hidden="true">
            <Picture image={image} alt="" sizes="2.75rem" />
          </span>
          See the dish<span className="sr-only">: {dish.name}</span>
        </button>
      ) : null}
    </li>
  );
}

/** Every dish with a photo, in menu order, for the touch-screen viewer. */
const viewerDishes: ViewerDish[] = [...menu.sections, ...desserts.sections].flatMap((section) =>
  section.items.flatMap((dish) => {
    const image = dish.image ? imageFor(dish.id) : undefined;
    return image
      ? [
          {
            id: dish.id,
            name: dish.name,
            course: section.nameEn,
            description: dish.description,
            price: formatPrice(dish.price),
            image,
          },
        ]
      : [];
  }),
);

/**
 * The page's opening (D105, the "Cover" prototype): centred like the front of a printed
 * menu. The Home philosophy heading, "Menu", and the client's line on simplicity between two
 * gold hairlines that draw out from a star. Behind it the dish-photo loop (D106) plays
 * slowly, barely there: near dark in the middle, a little stronger toward the sides.
 */
/** The dish loop's five shots (D51), for the laptop slideshow (D107): photo and camera move. */
const FILM_SHOTS: Array<[string, Still['move']]> = [
  ['cicchetti-della-casa', 'in'],
  ['fettucce-alla-crema-di-zucca', 'right'],
  ['linguine-con-gamberi', 'out'],
  ['filetto-di-manzo-in-crosta-di-pistacchi', 'left'],
  ['tiramisu', 'in'],
];

function MenuCover() {
  const film = videoFor(site.media.menuVideo.src);
  const stills = FILM_SHOTS.flatMap(([key, move]) => {
    const image = imageFor(key);
    return image ? [{ image, move }] : [];
  });
  return (
    <header className={styles.cover} aria-labelledby="menu-title">
      {film ? <MenuFilm video={film} stills={stills} /> : null}
      <div className={`container ${styles.coverInner}`}>
        <p className={`label ${styles.coverEyebrow}`}>{site.copy.philosophyHeading}</p>
        <h1 id="menu-title" className={styles.coverTitle}>
          Menu
        </h1>
        <div className={styles.coverRule} aria-hidden="true">
          <span />
          <i>✦</i>
          <span />
        </div>
        <p className={styles.coverLine}>{site.copy.philosophyShort}</p>
        <div className={`${styles.coverRule} ${styles.coverRuleEnd}`} aria-hidden="true">
          <span />
          <span />
        </div>
      </div>
    </header>
  );
}

function DishGroups({ sections }: { sections: DishSection[] }) {
  return sections.map((section) => (
    <section key={section.id} className={styles.group} aria-labelledby={`group-${section.id}`}>
      <h3 id={`group-${section.id}`} className={styles.groupTitle}>
        {section.nameIt}
        <small>{section.nameEn}</small>
      </h3>
      <ul className={`${styles.rows} ${styles.dishRows}`}>
        {section.items.map((dish) => (
          <DishRow key={dish.id} dish={dish} />
        ))}
      </ul>
    </section>
  ));
}

/**
 * The price column labels over a list. On laptops the list runs in two columns (D103), so
 * the labels are shown over each; the second copy is hidden below that width.
 */
function ColumnHeads({ labels }: { labels: string[] }) {
  const head = (extra = '') => (
    <div className={`${styles.row} ${extra}`}>
      <span />
      <span className={`${styles.rowPrices} ${styles.muted}`}>
        {labels.map((l) => (
          <span key={l}>{l}</span>
        ))}
      </span>
    </div>
  );
  return (
    <div className={styles.colHeads} aria-hidden="true">
      {head()}
      {head(styles.colHeadSecond)}
    </div>
  );
}

function DrinkRows({ section }: { section: DrinkSection }) {
  if (section.shape === 'priceColumns') {
    const groups = section.groups ?? [{ name: null, items: section.items ?? [] }];
    return (
      <>
        <ColumnHeads labels={section.priceColumns.map((c) => c.label)} />
        {groups.map((group, gi) => (
          <div key={group.name ?? gi}>
            {group.name ? <h4 className={`label ${styles.subgroup}`}>{group.name}</h4> : null}
            <ul className={`${styles.rows} ${styles.splitRows}`}>
              {group.items.map((item) => (
                <li key={item.id} className={styles.row} data-candle-item="" data-item={item.id}>
                  <span>
                    {item.name}
                    {item.abv !== null ? <span className={styles.muted}> {item.abv}%</span> : null}
                  </span>
                  <span className={styles.rowPrices}>
                    {section.priceColumns.map((c) => {
                      const p = item.prices[c.id];
                      return (
                        <span key={c.id}>
                          {p !== undefined ? formatPrice(p) : '–'}
                          <span className="sr-only"> for {c.label}</span>
                        </span>
                      );
                    })}
                  </span>
                  <AllergenLines item={item} askStaff={false} />
                </li>
              ))}
            </ul>
          </div>
        ))}
      </>
    );
  }
  return (
    <ul className={`${styles.rows} ${styles.splitRows}`}>
      {section.items.map((item) => {
        const detail = [item.description, item.details, item.abv ? `${item.abv}%` : null]
          .filter(Boolean)
          .join(' · ');
        return (
          <li key={item.id} className={styles.row} data-candle-item="" data-item={item.id}>
            <span>{item.name}</span>
            {section.shape === 'price' ? (
              <span className={styles.price}>{formatPrice(item.price)}</span>
            ) : (
              <span />
            )}
            {detail ? <span className={styles.rowDetail}>{detail}</span> : null}
            <AllergenLines item={item} askStaff={false} />
          </li>
        );
      })}
    </ul>
  );
}

export default function MenuPage() {
  return (
    <div className={styles.dimmed} data-allergen-scope="" data-meets-footer="">
      {/* The candle burns from the opening down (D105). */}
      <CandleLight>
        <MenuCover />
        <div className={`container ${styles.menuBody}`}>
          <SectionTabs
            label="Menu sections"
            className={styles.tabs}
            navClassName={styles.tabsNav}
            indicatorClassName={styles.tabIndicator}
            tabs={[
              { id: 'menu', label: 'Menu' },
              { id: 'dessert', label: 'Dessert' },
              { id: wine.tab.id, label: wine.tab.label },
            ]}
          >
            <AllergenSummary categories={CATEGORIES} copy={allergens.picker} />
          </SectionTabs>

          <section id="menu" className={styles.menuSection} aria-labelledby="menu-heading">
            {/* The page title above already says "Menu"; the tab's heading is for screen readers. */}
            <h2 id="menu-heading" className="sr-only">
              Menu
            </h2>
            <p className={styles.muted}>{allergens.generalNote}</p>
            <AllergenPicker categories={CATEGORIES} copy={allergens.picker} />
            <Legend />
            <p className={styles.photoHint} aria-hidden="true">
              <span data-hint="pointer">Move the candle over a dish to see it.</span>
              <span data-hint="centre">Tap “See the dish” for its photo.</span>
            </p>
            <DishGroups sections={menu.sections} />
          </section>

          <section id="dessert" className={styles.menuSection} aria-labelledby="dessert-heading">
            <h2 id="dessert-heading">Dessert</h2>
            <p className={styles.muted}>{allergens.generalNote}</p>
            <AllergenEcho categories={CATEGORIES} copy={allergens.picker} />
            <Legend />
            <DishGroups sections={desserts.sections} />
          </section>

          <section id={wine.tab.id} className={styles.menuSection} aria-labelledby="wine-heading">
            <h2 id="wine-heading">{wine.tab.label}</h2>
            <p className={styles.muted}>{allergens.generalNote}</p>
            <AllergenEcho
              categories={CATEGORIES}
              copy={allergens.picker}
              note={allergens.picker.drinksNote}
            />
            <p className={styles.placeholderNote}>
              {wine.notes.glassSizes} {wine.notes.smallGlass} {wine.notes.vat}
            </p>

            {wine.groups.map((group) => (
              <section key={group.id} className={styles.group} aria-labelledby={`wine-${group.id}`}>
                <h3 id={`wine-${group.id}`} className={styles.groupTitle}>
                  {group.name}
                </h3>
                <ColumnHeads labels={[`${group.glassMl} ml`, 'Bottle']} />
                <ul
                  className={[
                    styles.rows,
                    styles.splitRows,
                    DOWN_THEN_ACROSS.has(group.id) ? styles.downRows : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                  style={
                    DOWN_THEN_ACROSS.has(group.id)
                      ? ({ '--rows': Math.ceil(group.wines.length / 2) } as CSSProperties)
                      : undefined
                  }
                >
                  {group.wines.map((w) => (
                    <li key={w.id} className={styles.row} data-candle-item="" data-item={w.id}>
                      <span>
                        {w.name}
                        {w.vintage ? <span className={styles.muted}> {w.vintage}</span> : null}
                      </span>
                      <span className={styles.rowPrices}>
                        <span>
                          {w.glass !== null ? (
                            <>
                              {formatPrice(w.glass)}
                              <span className="sr-only"> per glass</span>
                            </>
                          ) : (
                            <span className="sr-only">Not by the glass</span>
                          )}
                        </span>
                        <span>
                          {formatPrice(w.bottle)}
                          <span className="sr-only"> per bottle</span>
                        </span>
                      </span>
                      {w.producer || w.region || w.note ? (
                        <span className={styles.rowDetail}>
                          {[w.producer, w.region].filter(Boolean).join(', ')}
                          {w.note ? <> — {w.note}</> : null}
                        </span>
                      ) : null}
                    </li>
                  ))}
                </ul>
              </section>
            ))}

            {wine.drinks.map((section) => (
              <section
                key={section.id}
                className={styles.group}
                aria-labelledby={`bar-${section.id}`}
              >
                <h3 id={`bar-${section.id}`} className={styles.groupTitle}>
                  {section.nameIt ?? section.name}
                  {section.nameIt ? <small>{section.name}</small> : null}
                  {section.shape === 'uniformPrice' ? (
                    <small>all {formatPrice(section.uniformPrice)}</small>
                  ) : null}
                </h3>
                {section.note ? <p className={styles.placeholderNote}>{section.note}</p> : null}
                <DrinkRows section={section} />
              </section>
            ))}
          </section>
        </div>
      </CandleLight>
      <DishViewer dishes={viewerDishes} />
      <DishPreview dishes={viewerDishes} />
      <SectionIndex
        label="Menu courses"
        sections={[
          // The opening first, as on Home (D114), then every course and drinks group.
          { id: 'menu-title', label: 'Welcome', group: 'top' },
          ...menuSections(menu.sections, desserts.sections, wine.groups, wine.drinks),
        ]}
      />
    </div>
  );
}
