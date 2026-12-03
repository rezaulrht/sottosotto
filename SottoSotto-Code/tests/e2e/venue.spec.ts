import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import venue from '../../data/venue.json' with { type: 'json' };

/* M5 Venue page (BUILD_PLAN M5 "done when"). */

const stairs = (page: Page) => page.locator('[data-venue-stairs]');

test('the North Parade sentence is exactly as in venue.json and flagged for verification', async ({
  page,
}) => {
  await page.goto('/venue/');
  await expect(page.locator('[data-needs-verification]')).toHaveText(venue.setting.fact.text);
  const report = JSON.parse(readFileSync('content-report.json', 'utf8')) as {
    flags: Array<{ file: string; path: string; reasons: string[] }>;
  };
  expect(report.flags).toContainEqual({
    file: 'venue.json',
    path: 'setting.fact',
    reasons: ['needsVerification'],
  });
});

test("only the restaurant's own photos: no Wikimedia, no Our Story (D124)", async ({ page }) => {
  await page.goto('/venue/');
  // Asif's two photos have their places kept, marked "Photo to come" (D125).
  await expect(page.locator('main [data-placeholder]')).toHaveCount(2);
  await expect(page.locator('#venue-street').locator('xpath=ancestor::section')).toContainText(
    'Photo to come',
  );
  await expect(page.locator('main')).not.toContainText('Wikimedia');
  await expect(page.locator('main')).not.toContainText(/Lewis Clarke|Benjamin Smith/);
  await expect(page.getByRole('heading', { name: 'Our story' })).toHaveCount(0);
  await expect(page.locator('main')).not.toContainText('The Bath Chronicle');
  await expect(page.locator('main')).toContainText(venue.setting.lead);
  // The two Wikimedia photos are parked in the data in case Asif cannot send his own.
  expect(venue._fallbacks.river.credit.author).toBe('Benjamin Smith');
  expect(venue._fallbacks.street.credit.author).toBe('Lewis Clarke');
  const { flags } = JSON.parse(readFileSync('content-report.json', 'utf8')) as {
    flags: Array<{ file: string; path: string; reasons: string[] }>;
  };
  // The only flagged photos are the two placeholders, so production waits for them.
  expect(
    flags
      .filter((f) => f.file === 'venue.json' && /image/.test(f.path))
      .map((f) => f.path)
      .sort(),
  ).toEqual(['setting.image', 'stairs.image']);
});

test('Our Restaurant: every photo in one reel, no names, no shaped frames (D124)', async ({
  page,
}) => {
  await page.goto('/venue/');
  const section = page.locator('section[aria-labelledby="venue-restaurant"]');
  await expect(section.getByRole('heading', { level: 2, name: 'Our Restaurant' })).toBeAttached();
  for (const name of ['The vault', 'The bar', 'The cellar', 'The stonework']) {
    await expect(page.getByRole('heading', { name })).toHaveCount(0);
  }
  await expect(section.locator('[data-slide]')).toHaveCount(venue.restaurant.images.length);
  await expect(section.locator('figcaption')).toHaveCount(0);
  for (const img of venue.restaurant.images) {
    await expect(section.getByRole('img', { name: img.alt })).toHaveCount(1);
  }
  // Plain rectangles everywhere on the page: no arch, round or plaque frames.
  const radii = await page
    .locator('main figure > div')
    .evaluateAll((els) => els.map((el) => parseFloat(getComputedStyle(el).borderTopLeftRadius)));
  expect(Math.max(...radii)).toBeLessThan(20);
  // The drinks come straight after the bar (client).
  const srcs = venue.restaurant.images.map((i) => i.src);
  const bar = srcs.findIndex((s) => s.includes('bar-bottles'));
  expect(srcs.slice(bar + 1, bar + 4).every((s) => s.includes('cocktail'))).toBe(true);
});

test('Our Restaurant moves on by itself, five seconds a photo, even under the pointer (D125)', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'Pointer: laptops');
  await page.goto('/venue/');
  const section = page.locator('section[aria-labelledby="venue-restaurant"]');
  const slides = section.locator('[data-slide]');
  await slides.first().scrollIntoViewIfNeeded();
  // A pointer resting on the photos does not stop them (client: keep it moving).
  await slides.first().hover();
  await expect(slides.nth(1)).toHaveAttribute('data-active', '', { timeout: 7000 });
  await expect(slides.nth(2)).toHaveAttribute('data-active', '', { timeout: 7000 });
  // The visitor can stop it.
  await section.getByRole('button', { name: 'Pause the photos' }).click();
  await expect(section.getByRole('button', { name: 'Play the photos' })).toBeVisible();
  await page.waitForTimeout(6000);
  await expect(slides.nth(2)).toHaveAttribute('data-active', '');
});

test('the stairs: held while scrolling, the line arrives and the entrance rises', async ({
  page,
}) => {
  await page.goto('/venue/');
  const box = await stairs(page).boundingBox();
  const vh = page.viewportSize()!.height;
  expect(box!.height).toBeGreaterThan(vh * 2.5);
  const lines = page.locator('[data-venue-stairs] p span');
  await expect(lines).toHaveText(['Leave the street,', 'take the stairs,', 'and step inside.']);
  const top = await stairs(page).evaluate((el) => el.getBoundingClientRect().top + window.scrollY);
  // Near the start: the street fills the stage and the last line has not arrived.
  await page.evaluate((y) => window.scrollTo({ top: y + 10, behavior: 'instant' }), top);
  await expect
    .poll(() => lines.last().evaluate((el) => Number(getComputedStyle(el).opacity)))
    .toBeLessThan(0.2);
  // At the end: the street is a strip of light overhead and the whole line is there.
  await page.evaluate(
    (y) => window.scrollTo({ top: y + window.innerHeight * 1.8 - 5, behavior: 'instant' }),
    top,
  );
  await expect
    .poll(() => lines.last().evaluate((el) => Number(getComputedStyle(el).opacity)))
    .toBeGreaterThan(0.95);
  // The entrance waits at the foot of the stairs, a plain rectangle (D124).
  await expect(page.getByRole('img', { name: venue.stairs.entrance.alt })).toBeVisible();
});

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('everything is static: no pins, the stairs are one short screen, the reel still', async ({
    page,
  }) => {
    await page.goto('/venue/');
    await expect(page.locator('[data-motion-mode="reduced"]')).toHaveCount(1);
    await expect(page.locator('main [data-pinned]')).toHaveCount(0);
    const box = await stairs(page).boundingBox();
    expect(box!.height).toBeLessThanOrEqual(page.viewportSize()!.height);
    await expect(page.locator('[data-venue-stairs] p span').last()).toHaveCSS('opacity', '1');
    await expect(page.locator('[data-venue-reel] [data-autoplay]')).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Pause the photos' })).toHaveCount(0);
  });
});
