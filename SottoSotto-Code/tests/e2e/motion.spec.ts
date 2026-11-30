import { expect, test, type Page } from '@playwright/test';

/* Motion across the site (D79): arrivals, the tucking header, rises, steps, reading line. */

const header = (page: Page) => page.locator('header').first();
/**
 * Scrolls like a visitor. On desktop Lenis (smooth scrolling) owns the scroll position and
 * can undo a plain window.scrollTo on its next frame, so there it is a wheel turn; phones
 * (no Lenis) jump.
 */
async function scrollBy(page: Page, dy: number) {
  const lenis = await page.evaluate(() => document.documentElement.classList.contains('lenis'));
  if (lenis) {
    await page.mouse.move(400, 300);
    await page.mouse.wheel(0, dy);
  } else {
    await page.evaluate(
      (d) => window.scrollTo({ top: window.scrollY + d, behavior: 'instant' }),
      dy,
    );
  }
}

/**
 * Waits until the page has stopped scrolling. On desktop Lenis eases towards its target, so
 * after several wheel turns on a slow machine it can still have a long way to go; a scroll up
 * issued then only shortens the trip down, and the header rightly stays tucked.
 */
async function settle(page: Page) {
  let last = -1;
  await expect
    .poll(
      async () => {
        const y = await page.evaluate(() => window.scrollY);
        const still = Math.abs(y - last) < 1;
        last = y;
        return still;
      },
      { intervals: [150], timeout: 10_000 },
    )
    .toBe(true);
}

test('reading down tucks the header away; the first scroll up brings it back', async ({ page }) => {
  await page.goto('/privacy/');
  await page.waitForLoadState('networkidle');
  await scrollBy(page, 1400);
  // The header starts watching the scroll once the page has hydrated, which on a busy
  // machine can be after the first scroll; so keep reading down until it has noticed.
  await expect
    .poll(
      async () => {
        await scrollBy(page, 200);
        return header(page).getAttribute('data-tucked');
      },
      { timeout: 15_000 },
    )
    .toBe('');
  await expect
    .poll(() => header(page).evaluate((el) => el.getBoundingClientRect().bottom))
    .toBeLessThanOrEqual(1);
  await settle(page);
  await scrollBy(page, -200);
  await expect(header(page)).not.toHaveAttribute('data-tucked', '');
  // Near the top it always stays.
  await scrollBy(page, -100_000);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
  await scrollBy(page, 120);
  await expect(header(page)).not.toHaveAttribute('data-tucked', '');
});

test('going to another page: the new page settles in', async ({ page, isMobile }) => {
  test.skip(isMobile, 'The phone menu is a dialog; the arrival is the same code path');
  await page.goto('/privacy/');
  await page.waitForLoadState('networkidle');
  // A fresh load is never animated.
  expect(await page.locator('#main').evaluate((el) => el.getAnimations().length)).toBe(0);
  await page.getByRole('banner').getByRole('link', { name: 'Find Us' }).click();
  await expect
    .poll(() => page.locator('#main').evaluate((el) => el.getAnimations().length), {
      intervals: [20, 50, 100],
    })
    .toBeGreaterThan(0);
  await expect(page).toHaveURL(/\/find-us\/$/);
});

test('groups below the fold rise in the first time they are seen', async ({ page }) => {
  await page.goto('/find-us/');
  await page.waitForLoadState('networkidle');
  const parking = page.locator('#parking ul');
  await expect(parking).toHaveAttribute('data-rise-wait', '');
  await expect(parking.locator('li').first()).toHaveCSS('opacity', '0');
  await parking.scrollIntoViewIfNeeded();
  await expect(parking).not.toHaveAttribute('data-rise-wait', '');
  await expect(parking.locator('li').last()).toHaveCSS('opacity', '1', { timeout: 4000 });
  // Read in full by assistive tech all along.
  await expect(parking.getByRole('heading', { level: 3 })).toHaveCount(3);
});

test('privacy: a reading line follows the scroll', async ({ page }) => {
  await page.goto('/privacy/');
  const line = page.locator('main [aria-hidden="true"]').first();
  // Drawn (it starts at zero width, so it is not "visible" yet).
  await expect(line).toHaveCSS('display', 'block');
  const scale = () =>
    line.evaluate((el) => new DOMMatrixReadOnly(getComputedStyle(el).transform).a);
  expect(await scale()).toBeLessThan(0.05);
  await page.evaluate(() =>
    window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }),
  );
  await expect.poll(scale).toBeGreaterThan(0.95);
});

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('nothing waits hidden, the header stays, no reading line', async ({ page }) => {
    await page.goto('/find-us/');
    await page.waitForLoadState('networkidle');
    await expect(page.locator('[data-rise-wait]')).toHaveCount(0);
    await scrollBy(page, 1400);
    await page.waitForTimeout(300);
    await expect(header(page)).not.toHaveAttribute('data-tucked', '');
    await page.goto('/privacy/');
    await expect(page.locator('main [aria-hidden="true"]').first()).toHaveCSS('display', 'none');
  });
});
