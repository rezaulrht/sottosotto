import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import allergenData from '../../data/allergens.json' with { type: 'json' };
import desserts from '../../data/desserts.json' with { type: 'json' };
import menu from '../../data/menu.json' with { type: 'json' };
import site from '../../data/site.json' with { type: 'json' };
import wine from '../../data/wine.json' with { type: 'json' };

/* M4 Menu page (BUILD_PLAN M4 "done when"). */

// Counted with reduce: the JSON's mixed item shapes do not type-check through flatMap.
const sum = (lists: Array<{ length: number }>) => lists.reduce((n, l) => n + l.length, 0);
const drinkLists = (
  wine.drinks as Array<{ items?: unknown[]; groups?: Array<{ items: unknown[] }> }>
).flatMap((s) => (s.items ? [s.items] : (s.groups ?? []).map((g) => g.items)));

const COUNTS = {
  dishes: sum(menu.sections.map((s) => s.items)),
  desserts: sum(desserts.sections.map((s) => s.items)),
  wines: sum(wine.groups.map((g) => g.wines)),
  bar: sum(drinkLists),
};

test('every item in the data renders (23 dishes, 8 desserts and cheese, 28 wines, 89 bar items)', async ({
  page,
}) => {
  expect(COUNTS).toEqual({ dishes: 23, desserts: 8, wines: 28, bar: 89 });
  await page.goto('/menu/');
  await expect(page.locator('#menu [data-candle-item]')).toHaveCount(COUNTS.dishes);
  await expect(page.locator('#dessert [data-candle-item]')).toHaveCount(COUNTS.desserts);
  await expect(page.locator(`#${wine.tab.id} [data-candle-item]`)).toHaveCount(
    COUNTS.wines + COUNTS.bar,
  );
});

test.describe('tabs', () => {
  test('scroll to the section, update the hash and mark the current tab', async ({ page }) => {
    await page.goto('/menu/');
    const tabs = page.getByRole('navigation', { name: 'Menu sections' });
    await tabs.getByRole('link', { name: 'Dessert' }).click();
    await expect(page).toHaveURL(/\/menu\/#dessert$/);
    await expect(page.locator('#dessert-heading')).toBeInViewport();
    await expect(tabs.getByRole('link', { name: 'Dessert' })).toHaveAttribute(
      'aria-current',
      'location',
    );
  });

  for (const hash of ['dessert', wine.tab.id]) {
    test(`/menu/#${hash} opens in the right place`, async ({ page }) => {
      await page.goto(`/menu/#${hash}`);
      await expect(page.locator(`#${hash}-heading`)).toBeInViewport();
    });
  }
});

test.describe('allergens (D100)', () => {
  const pick = (page: Page, name: string) =>
    page.locator('#allergens').getByRole('button', { name, exact: true }).click();
  const lines = (page: Page, id: string) =>
    page.locator(
      `[data-item="${id}"] [data-allergen]:visible, [data-item="${id}"] [data-allergen-nodata]:visible`,
    );

  test('nothing picked: no allergen lines anywhere', async ({ page }) => {
    await page.goto('/menu/');
    await expect(page.locator('#allergens')).toBeVisible();
    await expect(page.locator('[data-allergen]:visible')).toHaveCount(0);
    await expect(page.locator('[data-allergen-nodata]:visible')).toHaveCount(0);
  });

  test('a pick marks the dishes in red, with whether they can be made without; nothing is hidden', async ({
    page,
  }) => {
    await page.goto('/menu/');
    const items = await page.locator('[data-candle-item]').count();
    await pick(page, 'Nuts');
    await pick(page, 'Garlic/Onion');
    await expect(page.locator('#allergens').getByRole('button', { name: 'Nuts' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await expect(lines(page, 'portobello-alla-griglia-con-caprino')).toHaveText([
      'Contains Garlic/Onion · cannot be made without',
      'Contains Nuts · can be made without',
    ]);
    await expect(page.locator('[data-candle-item]')).toHaveCount(items);
    await expect(page.locator('#allergens [role="status"]')).toContainText('marked in red');
    // Dessert and Wine repeat what is picked.
    await expect(page.locator('#dessert')).toContainText('Marked in red: Garlic/Onion, Nuts');
    await pick(page, 'Clear');
    await expect(page.locator('[data-allergen]:visible')).toHaveCount(0);
  });

  test('no data says "please ask staff", never "none" (cheese board; Wine tab once)', async ({
    page,
  }) => {
    await page.goto('/menu/');
    await pick(page, 'Lactose');
    await expect(lines(page, 'formaggi-con-marmellata-di-cipolle')).toHaveText([
      allergenData.picker.noData,
    ]);
    await expect(page.locator(`#${wine.tab.id}`)).toContainText(allergenData.picker.drinksNote);
  });

  test('Gelato / Sorbetto: the line names the variant', async ({ page }) => {
    await page.goto('/menu/');
    await pick(page, 'Lactose');
    await expect(lines(page, 'gelato-sorbetto')).toHaveText([
      'Gelato: contains Lactose · cannot be made without',
    ]);
  });

  test('the three estimated cocktails never show a line (Q29)', async ({ page }) => {
    await page.goto('/menu/');
    await pick(page, 'Citrus');
    await expect(lines(page, 'cosmopolitan')).toHaveCount(1); // client data does
    for (const id of ['bellini', 'hugo-spritz', 'aperol-spritz']) {
      await expect(page.locator(`[data-item="${id}"]`)).toHaveCount(1);
      await expect(page.locator(`[data-item="${id}"] [data-allergen]`)).toHaveCount(0);
    }
  });

  test('the general note appears once per section', async ({ page }) => {
    await page.goto('/menu/');
    for (const id of ['menu', 'dessert', wine.tab.id]) {
      const section = page.locator(`#${id}`);
      await expect(section.getByText(allergenData.generalNote, { exact: true })).toHaveCount(1);
    }
  });
});

test('opens on the line from Home, word by word', async ({ page }) => {
  await page.goto('/menu/');
  await expect(page.getByRole('heading', { level: 1, name: 'Menu' })).toBeVisible();
  await expect(
    page.locator('header').filter({ hasText: site.copy.philosophyHeading }),
  ).toContainText(site.copy.philosophyShort);
});

test('laptop: two columns; hovering a dish shows its card over the other column (D102)', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'Fine pointer only');
  await page.goto('/menu/');
  await expect(page.locator('[data-candle-ready]')).toHaveCount(1);
  const first = page.locator('#bruschetta-ai-gamberoni');
  const second = page.locator('#portobello-alla-griglia-con-caprino');
  const [a, b] = [await first.boundingBox(), await second.boundingBox()];
  expect(Math.round(a!.y)).toBe(Math.round(b!.y)); // side by side
  expect(b!.x).toBeGreaterThan(a!.x + a!.width);

  await second.locator('h4').hover();
  await expect(second).toHaveAttribute('data-lit', '');
  const card = page.locator('[data-dish-preview][data-open]');
  await expect(card).toContainText('Portobello alla griglia con caprino');
  // Over the left column, kept on screen.
  await expect
    .poll(async () => (await card.boundingBox())!.x + (await card.boundingBox())!.width)
    .toBeLessThanOrEqual(b!.x);
  // Kept on screen once it has settled (it glides between dishes).
  const vh = page.viewportSize()!.height;
  await expect
    .poll(async () => {
      const b = (await card.boundingBox())!;
      return b.y >= 0 && b.y + b.height <= vh;
    })
    .toBe(true);
  await expect(second.getByRole('button', { name: /See the dish/ })).toBeHidden();

  // Away from the dishes, it fades.
  await page.locator('#allergens').hover();
  await expect(card).toHaveCount(0);
});

test('phone: "See the dish" opens the viewer; next, allergens, close (D101)', async ({
  page,
  isMobile,
}) => {
  test.skip(!isMobile, 'Touch only');
  await page.goto('/menu/');
  await page.locator('#allergens').getByRole('button', { name: 'Nuts', exact: true }).click();
  const dish = page.locator('#portobello-alla-griglia-con-caprino');
  await dish.getByRole('button', { name: /See the dish/ }).click();
  const viewer = page.getByRole('dialog', { name: 'Portobello alla griglia con caprino' });
  await expect(viewer).toBeVisible();
  await expect(viewer.getByRole('img')).toBeVisible();
  await expect(viewer).toContainText('Contains Nuts · can be made without');
  await viewer.getByRole('button', { name: 'Next dish' }).click();
  await expect(
    page.getByRole('dialog', { name: 'Calamaretti fritti ai sette sapori' }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Close' }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.locator('html')).not.toHaveAttribute('data-viewer-open');
});

test('wine price columns line up; no "bottle only" label (D123)', async ({ page, isMobile }) => {
  await page.goto(`/menu/#${wine.tab.id}`);
  const rows = page.locator(`[aria-labelledby="wine-${wine.groups[0]!.id}"] li[data-item]`);
  // On laptops the list runs in two columns (D103): the prices line up within each column.
  const edges = await rows.evaluateAll((lis) =>
    lis.map((li) => {
      const [glass, bottle] = li.querySelectorAll<HTMLElement>(':scope > span:nth-child(2) > span');
      return [
        Math.round(li.getBoundingClientRect().left),
        glass!.getBoundingClientRect().right,
        bottle!.getBoundingClientRect().right,
      ];
    }),
  );
  const columns = new Map<number, Array<number[]>>();
  for (const e of edges) columns.set(e[0]!, [...(columns.get(e[0]!) ?? []), e]);
  expect(columns.size).toBe(isMobile ? 1 : 2);
  for (const col of columns.values()) {
    expect(new Set(col.map((e) => Math.round(e[1]!))).size).toBe(1);
    expect(new Set(col.map((e) => Math.round(e[2]!))).size).toBe(1);
  }
  await expect(page.locator(`#${wine.tab.id}`)).not.toContainText('bottle only');
});

test('White & Rosé and Red read down the left column, then the right (D123)', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'Laptops: two columns');
  await page.goto(`/menu/#${wine.tab.id}`);
  for (const id of ['white-rose', 'red']) {
    const order = await page
      .locator(`[aria-labelledby="wine-${id}"] li[data-item]`)
      .evaluateAll((lis) => {
        const pos = lis.map((li, i) => ({
          i,
          x: Math.round(li.getBoundingClientRect().left),
          y: (li as HTMLElement).offsetTop,
        }));
        const cols = [...new Set(pos.map((p) => p.x))].sort((a, b) => a - b);
        return cols.flatMap((c) =>
          pos
            .filter((p) => p.x === c)
            .sort((a, b) => a.y - b.y)
            .map((p) => p.i),
        );
      });
    expect(order).toEqual([...order.keys()]);
  }
});

test('keyboard scrolling lights the row in the middle of the screen', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'Desktop: the pointer candle hands over to the keyboard');
  await page.goto(`/menu/#${wine.tab.id}`);
  await expect(page.locator('[data-candle-mode="pointer"]')).toHaveCount(1);
  await page.locator(`#${wine.tab.id}-heading`).click(); // focus the page without scrolling away
  await page.keyboard.press('PageDown');
  await expect(page.locator('[data-candle-input="keyboard"]')).toHaveCount(1);
  await expect(page.locator(`#${wine.tab.id} [data-candle-item][data-lit]`).first()).toBeVisible();
});

test('axe: no accessibility violations on the menu (lit and dim states)', async ({ page }) => {
  await page.goto('/menu/');
  await page.waitForLoadState('load');
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(results.violations.map((v) => `${v.id}: ${v.nodes.length} × ${v.help}`)).toEqual([]);
});
