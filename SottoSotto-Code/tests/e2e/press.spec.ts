import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import press from '../../data/press.json' with { type: 'json' };

/* Home press: the client's newspaper film with its square (D70, D87). */

// The film runs on real time (a 2.6 s title card, 8.6 s pages, a 9 s pause check), and a
// busy machine also takes a while to scroll it into view: a minute per test, not thirty s.
test.describe.configure({ timeout: 60_000 });

const film = (page: Page) => page.locator('[data-press-film]');
const reader = (page: Page) => page.locator('dialog[aria-labelledby="press-reader-title"]');
const current = (page: Page) => film(page).locator('[data-sheet][data-current]');
const callout = (page: Page) => film(page).locator('[data-press-callout]');

/**
 * Brings the film to the top of the screen. On desktop, Lenis (smooth scrolling) owns the
 * scroll position and can undo a plain window.scrollTo on its next frame, which on a busy
 * machine left the film 2160 px down; so desktop scrolls like a visitor, with the wheel,
 * and phones (no Lenis) jump. Settled means still in place a second later.
 */
async function bringFilmIntoView(page: Page) {
  const top = await film(page).evaluate((el) => el.getBoundingClientRect().top);
  if (Math.abs(top) < 5) return;
  const lenis = await page.evaluate(() => document.documentElement.classList.contains('lenis'));
  if (lenis) {
    await page.mouse.move(400, 300);
    await page.mouse.wheel(0, top);
  } else {
    await film(page).evaluate((el) =>
      window.scrollTo({
        top: el.getBoundingClientRect().top + window.scrollY,
        behavior: 'instant',
      }),
    );
  }
}

async function toFilm(page: Page) {
  await page.goto('/');
  const offset = () => film(page).evaluate((el) => Math.abs(el.getBoundingClientRect().top));
  await expect
    .poll(
      async () => {
        await bringFilmIntoView(page);
        await page.waitForTimeout(1000);
        return offset();
      },
      { timeout: 30_000 },
    )
    .toBeLessThan(5);
}

/** The sheet on screen now, or null between pages. */
const currentId = (page: Page) =>
  film(page).evaluate(
    (el) => el.querySelector('[data-sheet][data-current]')?.getAttribute('data-sheet') ?? null,
  );

/**
 * Waits for a page to be on screen in the playing film. The film's clock runs only while
 * the film is at least 40% on screen, and on a busy machine Home's pins can still nudge the
 * scroll after toFilm settled; so the film is put back in view on every poll, and the wait
 * is long enough for a slow machine (the intro alone is 2.6 s of real time).
 */
async function untilPage(page: Page, id: string) {
  await expect
    .poll(
      async () => {
        await bringFilmIntoView(page);
        return currentId(page);
      },
      { timeout: 20_000, intervals: [500] },
    )
    .toBe(id);
}

/** The ring's place on its page, as fractions of the page. */
async function ringOnPage(page: Page) {
  return current(page).evaluate((sheet) => {
    const s = sheet.getBoundingClientRect();
    const r = sheet.querySelector('[data-ring]')!.getBoundingClientRect();
    return [
      (r.left - s.left) / s.width,
      (r.top - s.top) / s.height,
      r.width / s.width,
      r.height / s.height,
    ];
  });
}

test('the film holds every page; FOUR Bath never opens', async ({ page }) => {
  await page.goto('/');
  await expect(film(page).locator('[data-sheet]')).toHaveCount(press.items.length);
  for (const item of press.items) {
    const sheet = film(page).locator(`[data-sheet="${item.id}"]`);
    expect(await sheet.evaluate((el) => el.tagName)).toBe(item.readable ? 'A' : 'DIV');
  }
});

test('it plays the film: title card, a page lands, zooms, and the square rings Sotto Sotto', async ({
  page,
}) => {
  // The film opens on its title card (and holds it while off screen).
  await page.goto('/');
  await expect(film(page)).toHaveAttribute('data-phase', 'intro');
  await expect(film(page)).toContainText('Sotto Sotto in the news');
  await toFilm(page);
  // The national papers lead (D93): The Daily Telegraph first.
  test.slow();
  await untilPage(page, 'telegraph-2015');
  // The square is drawn while the page is zoomed in. On a busy machine a check can fall just
  // after that moment, so look again while the Telegraph is still the page on screen (D129).
  await expect
    .poll(
      async () => {
        await bringFilmIntoView(page);
        const ring = await current(page)
          .locator('[data-ring]')
          .isVisible()
          .catch(() => false);
        return ring ? currentId(page) : null;
      },
      { timeout: 20_000 },
    )
    .toBe('telegraph-2015');
  await expect(callout(page)).toContainText('I come from a land down under');
  await expect(callout(page)).toContainText('The Daily Telegraph');
  // Papers are named, never dated (D92): the Telegraph's page is from March 2015.
  await expect(film(page)).not.toContainText('2015');
});

test('it waits off screen', async ({ page }) => {
  await page.goto('/');
  await page.waitForTimeout(3500);
  await expect(film(page)).toHaveAttribute('data-phase', 'intro');
});

test('pause stops it where it is; play carries on', async ({ page }) => {
  await toFilm(page);
  // Start from a known page (autoplay itself is the test above).
  await film(page).locator('[data-press-mark="bath-chronicle-2012"]').click();
  await expect(current(page)).toHaveAttribute('data-sheet', 'bath-chronicle-2012');
  await page.getByRole('button', { name: 'Pause the press film' }).click();
  await expect(film(page)).toHaveAttribute('data-paused', '');
  await page.waitForTimeout(9000);
  await expect(current(page)).toHaveAttribute('data-sheet', 'bath-chronicle-2012');
  await page.getByRole('button', { name: 'Play the press film' }).click();
  await expect(film(page)).not.toHaveAttribute('data-paused', '');
});

test('next, previous and the arrow keys move through the pages', async ({ page }) => {
  await toFilm(page);
  // Start from a known page: the film may already be past its title card on a slow machine.
  await film(page).locator('[data-press-mark="bath-chronicle-2012"]').click();
  await expect(current(page)).toHaveAttribute('data-sheet', 'bath-chronicle-2012');
  const next = page.getByRole('button', { name: 'Next page' });
  await next.click();
  await expect(current(page)).toHaveAttribute('data-sheet', 'western-daily-press-2012');
  await next.press('ArrowRight');
  await expect(current(page)).toHaveAttribute('data-sheet', 'bath-life-review');
  await next.press('ArrowLeft');
  await expect(current(page)).toHaveAttribute('data-sheet', 'western-daily-press-2012');
  await expect(film(page).locator('[data-press-mark][aria-current="true"]')).toHaveAttribute(
    'data-press-mark',
    'western-daily-press-2012',
  );
});

test('"Read this page" opens the reader with the square; Escape returns focus', async ({
  page,
}) => {
  await toFilm(page);
  await expect(reader(page)).toHaveAttribute('data-ready', '');
  await film(page).locator('[data-press-mark="bath-chronicle-2012"]').click();
  await expect(current(page)).toHaveAttribute('data-sheet', 'bath-chronicle-2012');
  const read = film(page).locator('[data-press-read]');
  await read.focus();
  await page.keyboard.press('Enter');
  await expect(reader(page)).toBeVisible();
  await expect(reader(page)).toContainText('The Bath Chronicle');
  await expect(reader(page).locator('[data-ring]')).toBeVisible();
  await expect(film(page)).toHaveAttribute('data-paused', '');
  await page.keyboard.press('Escape');
  await expect(reader(page)).toBeHidden();
  await expect(read).toBeFocused();
});

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('still pages, already zoomed, each with its square on the Sotto Sotto part', async ({
    page,
  }) => {
    test.setTimeout(90_000); // steps through every page (16 since D87)
    await toFilm(page);
    await expect(film(page)).not.toHaveAttribute('data-moving', '');
    await expect(page.getByRole('button', { name: /press film/ })).toHaveCount(0);
    const next = page.getByRole('button', { name: 'Next page' });
    for (const [i, item] of press.items.entries()) {
      await expect(current(page)).toHaveAttribute('data-sheet', item.id);
      await expect(current(page).locator('[data-ring]')).toBeVisible();
      await expect(callout(page)).toContainText(item.headline);
      const ring = await ringOnPage(page);
      ring.forEach((v, k) => expect(Math.abs(v - item.box[k]!)).toBeLessThan(0.01));
      await expect(film(page).locator('[data-press-read]')).toHaveCount(item.readable ? 1 : 0);
      if (i < press.items.length - 1) await next.click();
    }
  });

  test('axe: no violations on the film', async ({ page }) => {
    await toFilm(page);
    const results = await new AxeBuilder({ page })
      .include('[data-press-film]')
      .withTags(['wcag2a', 'wcag2aa', 'wcag22aa'])
      .analyze();
    expect(results.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
  });
});

test('axe: no violations on Home with the reader open', async ({ page }) => {
  await toFilm(page);
  await expect(reader(page)).toHaveAttribute('data-ready', '');
  await page.getByRole('button', { name: 'Next page' }).click();
  await film(page).locator('[data-press-read]').focus();
  await page.keyboard.press('Enter');
  await expect(reader(page)).toBeVisible();
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag22aa'])
    .analyze();
  expect(results.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
});

test('phone: one screen tall, no sideways scroll', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'Phone only');
  await page.goto('/');
  const height = await film(page).evaluate((el) => el.getBoundingClientRect().height);
  expect(height).toBeLessThanOrEqual(page.viewportSize()!.height + 1);
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
});

test('the national papers are named above the film (D93)', async ({ page }) => {
  await page.goto('/');
  const strip = page.locator('[data-press-nationals]');
  await expect(strip.getByRole('listitem')).toHaveText([
    'The Daily Telegraph',
    'The Week',
    'The Sun on Sunday',
  ]);
  await strip.scrollIntoViewIfNeeded();
  await expect(strip).toBeVisible();
});

test('the marks jump to any paper', async ({ page }) => {
  await toFilm(page);
  await film(page).locator('[data-press-mark="telegraph-2015"]').click();
  await expect(current(page)).toHaveAttribute('data-sheet', 'telegraph-2015');
  await expect(film(page).locator('[data-press-mark="telegraph-2015"]')).toHaveAttribute(
    'aria-current',
    'true',
  );
});
