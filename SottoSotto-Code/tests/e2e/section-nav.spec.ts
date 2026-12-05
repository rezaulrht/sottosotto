import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import desserts from '../../data/desserts.json' with { type: 'json' };
import menu from '../../data/menu.json' with { type: 'json' };
import wine from '../../data/wine.json' with { type: 'json' };

/* Section navigation (D86): the floating section index and the Find Us tabs. */

/** The opening ("Welcome", D114) plus every course and drinks group. */
const MENU_GROUPS =
  1 + menu.sections.length + desserts.sections.length + wine.groups.length + wine.drinks.length;

/** Open the phone sheet when the dock is not shown (the phone project). */
async function reveal(page: Page, nav: ReturnType<Page['getByRole']>) {
  const button = nav.getByRole('button', { name: /Sections/ });
  if (await button.isVisible()) await button.click();
}

test('Home: the index lists the page sections and jumps to one', async ({ page }) => {
  await page.goto('/');
  const nav = page.getByRole('navigation', { name: 'On this page' });
  // Raw links: on phones the list is hidden until the Sections button opens it.
  await expect(nav.locator('a')).toHaveText([
    'Welcome',
    'Venue',
    'Press',
    'Menu',
    'Wine',
    'Book a table',
  ]);
  await reveal(page, nav);
  await nav.getByRole('link', { name: 'Wine' }).click();
  await expect(page).toHaveURL(/#home-wine$/);
  await expect(page.locator('#home-wine')).toBeInViewport();
  await expect(page.locator('#home-wine')).toBeFocused();
  // Raw link: on phones the sheet has closed again after the pick.
  await expect(nav.locator('a[href="#home-wine"]')).toHaveAttribute('aria-current', 'location');
  // And back up the page.
  await reveal(page, nav);
  // (Menu, not Venue: Venue's pinned stairs make the glide's end vary under load.)
  await nav.getByRole('link', { name: 'Menu' }).click();
  await expect(page.locator('#home-menu')).toBeInViewport();
  await expect(nav.locator('a[href="#home-menu"]')).toHaveAttribute('aria-current', 'location');
});

test('Menu: one index entry per course and drinks group', async ({ page }) => {
  await page.goto('/menu/');
  const nav = page.getByRole('navigation', { name: 'Menu courses' });
  await expect(nav.locator('a')).toHaveCount(MENU_GROUPS);
  await expect(nav.locator('a').first()).toHaveText('Welcome');
  await reveal(page, nav);
  await nav.getByRole('link', { name: 'Red', exact: true }).click();
  await expect(page).toHaveURL(/#wine-red$/);
  await expect(page.locator('#wine-red')).toBeInViewport();
  // And back to the top.
  await reveal(page, nav);
  await nav.getByRole('link', { name: 'Welcome' }).click();
  // A long glide (from the wine list to the top): give it time under a busy run.
  await expect(page.locator('#menu-title')).toBeInViewport({ timeout: 10_000 });
});

test('Venue: the index reaches Our Restaurant, clear of the header', async ({ page }) => {
  await page.goto('/venue/');
  const nav = page.getByRole('navigation', { name: 'On this page' });
  await reveal(page, nav);
  await nav.getByRole('link', { name: 'Our Restaurant' }).click();
  const heading = page.locator('#venue-restaurant');
  await expect(heading).toBeInViewport();
  // Settles below the header even though photos load and rise in on the way.
  await expect
    .poll(async () => (await heading.boundingBox())?.y ?? -1, { timeout: 5000 })
    .toBeGreaterThan(60);
});

test('Find Us: the index lists the page and jumps to Careers', async ({ page }) => {
  await page.goto('/find-us/');
  const nav = page.getByRole('navigation', { name: 'On this page' });
  await expect(nav.locator('a').first()).toHaveText('Find Us');
  await expect(nav.locator('a').last()).toHaveText('Careers');
  await reveal(page, nav);
  await nav.locator('a[href="#find-careers"]').click();
  await expect(page).toHaveURL(/#find-careers$/);
  await expect(page.locator('#find-careers')).toBeInViewport();
  await expect(nav.locator('a[href="#find-careers"]')).toHaveAttribute('aria-current', 'location');
});

test('desktop: names show under the pointer, not at rest', async ({ page, isMobile }) => {
  test.skip(isMobile, 'desktop dock only');
  await page.goto('/venue/');
  const nav = page.getByRole('navigation', { name: 'On this page' });
  const rooms = nav.locator('a[href="#venue-restaurant"]');
  const name = rooms.getByText('Our Restaurant');
  await page.waitForTimeout(1800); // the current section's name has had its moment
  await expect.poll(() => name.evaluate((el) => getComputedStyle(el).opacity)).toBe('0');
  await rooms.hover();
  await expect.poll(() => name.evaluate((el) => getComputedStyle(el).opacity)).toBe('1');
});

test('Find Us: every name shows at rest, on a dark shade (client meeting F1, D126)', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'desktop dock only');
  await page.goto('/find-us/');
  const nav = page.getByRole('navigation', { name: 'On this page' });
  await page.mouse.move(5, 5);
  await page.waitForTimeout(1800); // past the current section's moment
  for (const name of ['Find Us', 'Enquiries', 'Parking', 'Careers']) {
    const el = nav.locator('ol').getByText(name, { exact: true });
    await expect(el).toBeVisible();
    expect(Number(await el.evaluate((e) => getComputedStyle(e).opacity))).toBeGreaterThan(0.8);
  }
  const shade = await nav.evaluate((el) => getComputedStyle(el, '::before').backgroundImage);
  expect(shade).toContain('radial-gradient');
});

test.describe('phone', () => {
  test.skip(({ isMobile }) => !isMobile, 'phone layout only');

  test('the Sections button opens the list; Escape closes it', async ({ page }) => {
    await page.goto('/menu/');
    const nav = page.getByRole('navigation', { name: 'Menu courses' });
    const button = nav.getByRole('button', { name: /Sections/ });
    await expect(nav.locator('a').first()).toBeHidden();
    await button.click();
    await expect(button).toHaveAttribute('aria-expanded', 'true');
    await expect(nav.getByRole('link').first()).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(button).toHaveAttribute('aria-expanded', 'false');
    await expect(button).toBeFocused();
  });
});

test('no accessibility violations in the section navigation', async ({ page }) => {
  for (const [path, nav] of [
    ['/', 'On this page'],
    ['/find-us/', 'On this page'],
  ]) {
    await page.goto(path!);
    const results = await new AxeBuilder({ page }).include(`nav[aria-label="${nav}"]`).analyze();
    expect(results.violations).toEqual([]);
  }
});
