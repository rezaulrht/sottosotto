import { expect, test, type Page } from '@playwright/test';
import site from '../../data/site.json' with { type: 'json' };

/*
 * M3 Home page (BUILD_PLAN M3): every section in the three motion modes, no pinning on
 * phones, no hidden content without JS, resize and back/forward without breakage.
 */

const SECTIONS = ['Venue', 'Sotto Sotto in the news', 'Menu', 'Wine list', 'Reserve your table'];

function collectErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', (e) => errors.push(e.message));
  return errors;
}

const mode = (page: Page) => page.locator('[data-motion-mode]');

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('all content is visible and Book links go to Hospres', async ({ page }) => {
    await page.goto('/');
    for (const name of SECTIONS) {
      await expect(page.getByRole('heading', { level: 2, name })).toBeVisible();
    }
    // The philosophy section moved off Home (D103); its last two paragraphs sit above the
    // menu strip (D117).
    await expect(page.getByText(site.copy.philosophyFull[2]!)).toBeVisible();
    await expect(page.locator('[data-slide]')).toHaveCount(4);
    await expect(page.locator('[data-pinned]')).toHaveCount(0);
    for (const link of await page.locator('main a[data-booking]').all()) {
      await expect(link).toHaveAttribute('href', site.booking.url);
    }
    const opacity = await page
      .locator('[data-slide]')
      .last()
      .evaluate((el) => getComputedStyle(el).opacity);
    expect(opacity).toBe('1');
  });
});

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('static: no pinning, no split text', async ({ page }) => {
    const errors = collectErrors(page);
    await page.goto('/');
    await expect(mode(page)).toHaveAttribute('data-motion-mode', 'reduced');
    await expect(page.locator('[data-pinned]')).toHaveCount(0);
    await expect(page.locator('#home-venue')).toHaveText('Venue');
    await expect(page.locator('#home-venue > *')).toHaveCount(0);
    expect(errors).toEqual([]);
  });
});

test('phone: no pinning, sections still reveal', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'Phone only');
  const errors = collectErrors(page);
  await page.goto('/');
  await expect(mode(page)).toHaveAttribute('data-motion-mode', 'mobile');
  await expect(page.locator('[data-pinned]')).toHaveCount(0);
  await page.locator('[data-slide]').last().scrollIntoViewIfNeeded();
  await expect(page.locator('[data-slide]').last()).toBeVisible();
  expect(errors).toEqual([]);
});

test.describe('desktop', () => {
  test.skip(({ isMobile }) => isMobile, 'Desktop only');

  test('Lenis smooth scrolling, and nothing pinned on Home (D121)', async ({ page }) => {
    const errors = collectErrors(page);
    await page.goto('/');
    await expect(mode(page)).toHaveAttribute('data-motion-mode', 'desktop');
    await expect(page.locator('[data-pinned]')).toHaveCount(0);
    await expect(page.locator('html')).toHaveClass(/\blenis\b/);
    expect(errors).toEqual([]);
  });

  test('the venue reel moves with its arrows, and Press glides to the press (D121)', async ({
    page,
  }) => {
    await page.goto('/');
    const section = page.locator('section[aria-labelledby="home-venue"]');
    await expect(section.getByRole('link', { name: /Step inside/ })).toHaveAttribute(
      'href',
      '/venue/',
    );
    const prev = section.getByRole('button', { name: 'Previous photo' });
    const next = section.getByRole('button', { name: 'Next photo' });
    await next.scrollIntoViewIfNeeded();
    await expect(prev).toBeDisabled();
    await next.click();
    await expect(section.locator('[data-slide]').nth(1)).toHaveAttribute('data-active', '');
    await expect(prev).toBeEnabled();
    await section.getByRole('link', { name: /Press/ }).click();
    await expect(page).toHaveURL(/#home-press$/);
    // The heading is for screen readers only; the section itself arrives near the top.
    await expect
      .poll(() =>
        page
          .locator('section[aria-labelledby="home-press"]')
          .evaluate((el) => Math.abs(el.getBoundingClientRect().top) < window.innerHeight / 3),
      )
      .toBe(true);
  });

  test('resizing switches mode without errors', async ({ page }) => {
    const errors = collectErrors(page);
    await page.goto('/');
    await page.setViewportSize({ width: 800, height: 900 });
    await expect(mode(page)).toHaveAttribute('data-motion-mode', 'mobile');
    await page.setViewportSize({ width: 1280, height: 800 });
    await expect(mode(page)).toHaveAttribute('data-motion-mode', 'desktop');
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
    expect(errors).toEqual([]);
  });

  test('keyboard scrolling works', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('load');
    await page.waitForTimeout(300);
    await page.locator('body').click({ position: { x: 5, y: 300 } });
    await page.keyboard.press('PageDown');
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(200);
    // Let Lenis settle first: a key pressed mid-animation can be overtaken by it.
    let last = -1;
    await expect
      .poll(async () => {
        const y = await page.evaluate(() => Math.round(window.scrollY));
        const settled = y === last;
        last = y;
        return settled;
      })
      .toBe(true);
    await page.keyboard.press('End');
    await expect
      .poll(() =>
        page.evaluate(
          () => window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2,
        ),
      )
      .toBe(true);
  });

  test('back and forward keep the page working', async ({ page }) => {
    const errors = collectErrors(page);
    await page.goto('/');
    await page.locator('#site-header').getByRole('link', { name: 'Menu' }).click();
    await expect(page).toHaveURL(/\/menu\/$/);
    await page.goBack();
    await expect(page).toHaveURL(/\/$/);
    await expect(mode(page)).toHaveAttribute('data-motion-mode', 'desktop');
    await page.goForward();
    await expect(page.getByRole('heading', { level: 1, name: 'Menu' })).toBeVisible();
    expect(errors).toEqual([]);
  });
});

test('the wine section: barrel wall, the list’s groups, one button (D122)', async ({ page }) => {
  await page.goto('/');
  const section = page.locator('section[aria-labelledby="home-wine"]');
  await expect(section.getByRole('heading', { level: 2, name: 'Wine list' })).toBeAttached();
  await expect(section.getByRole('img', { name: /Wine barrels/ })).toBeAttached();
  await expect(section.getByRole('listitem')).toHaveCount(3);
  await expect(section).not.toContainText('Very soft with aromas');
  await expect(section).not.toContainText('£');
  await expect(section.getByRole('link', { name: /See the full wine list/ })).toHaveAttribute(
    'href',
    '/menu/#wine',
  );
});

test('the hero’s Opening times button lands on the times in full words (D120)', async ({
  page,
}) => {
  await page.goto('/');
  const block = page.locator('#opening-times');
  await expect(block).toContainText('We are open from Tuesday to Saturday');
  await expect(block).toContainText('12 pm to 2 pm and 5 pm to 10 pm');
  await expect(block).toContainText(site.hours.closedNote.text);
  await expect(page.locator('[data-hero]')).not.toContainText('Open today');
  await page
    .locator('[data-hero]')
    .getByRole('link', { name: /Opening times/ })
    .click();
  await expect(page).toHaveURL(/#opening-times$/);
  await expect(block).toBeInViewport();
});

test('the booking band runs straight into the footer', async ({ page }) => {
  await page.goto('/');
  const band = page.locator('section[aria-labelledby="home-book"]');
  await expect(band.getByRole('img', { name: /candles lit/ })).toBeAttached();
  await expect(band.getByRole('link', { name: /book a table/i })).toBeVisible();
  const gap = await band.evaluate((el) => {
    const footer = document.querySelector('footer')!;
    return footer.getBoundingClientRect().top - el.getBoundingClientRect().bottom;
  });
  expect(Math.abs(gap)).toBeLessThan(1);
});

test('the menu section is a strip of courses, each opening its part of the Menu page', async ({
  page,
}) => {
  await page.goto('/');
  const menu = page.locator('[aria-labelledby="home-menu"]');
  await expect(menu.getByRole('link', { name: /^See the full menu/ })).toHaveAttribute(
    'href',
    '/menu/',
  );
  const courses = menu.locator('li a');
  await expect(courses).toHaveCount(4);
  const hrefs = await courses.evaluateAll((els) => els.map((e) => e.getAttribute('href')));
  expect(hrefs).toEqual([
    '/menu/#group-starters',
    '/menu/#group-pasta-risotto',
    '/menu/#group-specialities',
    '/menu/#dessert',
  ]);
  for (const [i, name] of [
    'To start',
    'Pasta & risotto',
    'Specialities',
    'Desserts & Cheese',
  ].entries())
    await expect(courses.nth(i)).toContainText(name);
  // Each course has its photo and a taste of its dishes (names only, from the data).
  await expect(menu.locator('li img')).toHaveCount(4);
  await expect(courses.first()).toContainText('Bruschetta ai gamberoni');
  await expect(courses.first()).toContainText('6 dishes');
  // A taste, not a copy: no prices.
  await expect(menu).not.toContainText('£');
  await expect(page.locator('#home-find')).toHaveCount(0);
});

test('phone: the courses swipe sideways without widening the page', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'Phone only');
  await page.goto('/');
  const tops = await page
    .locator('[aria-labelledby="home-menu"] li')
    .evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().top)));
  expect(new Set(tops).size).toBe(1);
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
});

test('phone: the venue heading comes before its photos, which swipe sideways', async ({
  page,
  isMobile,
}) => {
  test.skip(!isMobile, 'Phone only');
  await page.goto('/');
  const venue = page.locator('[aria-labelledby="home-venue"]');
  // Layout boxes (offsetTop/Left), not the fade-in transform.
  const box = (el: HTMLElement) => ({ top: el.offsetTop, left: el.offsetLeft });
  const heading = await venue.getByRole('heading', { name: 'Venue' }).evaluate(box);
  const [first, second] = await venue
    .locator('[data-slide]')
    .evaluateAll((els) =>
      els
        .slice(0, 2)
        .map((e) => ({ top: (e as HTMLElement).offsetTop, left: (e as HTMLElement).offsetLeft })),
    );
  expect(heading.top).toBeLessThan(first!.top);
  expect(second!.top).toBe(first!.top);
  expect(second!.left).toBeGreaterThan(first!.left);
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
});
