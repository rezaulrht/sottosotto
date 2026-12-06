import { expect, test, type Page } from '@playwright/test';
import site from '../../data/site.json' with { type: 'json' };

/*
 * Book a Table (D84): every button opens the restaurant's Hospres booking page in a new
 * tab. Hospres is stubbed, so the tests never reach the real booking system.
 */

test.beforeEach(async ({ context }) => {
  await context.route('https://app.hospres.com/**', (route) =>
    route.fulfill({ contentType: 'text/html', body: '<title>Hospres stub</title>' }),
  );
});

async function headerBook(page: Page, isMobile: boolean) {
  if (isMobile) {
    // A tap before the page's scripts have loaded opens nothing: tap again until the menu
    // is open (D129: this raced on a busy machine).
    const menu = page.getByRole('dialog', { name: 'Site menu' });
    await expect(async () => {
      if (!(await menu.isVisible())) await page.getByRole('button', { name: 'Open menu' }).click();
      await expect(menu).toBeVisible({ timeout: 1000 });
    }).toPass({ timeout: 15_000 });
    return menu.getByRole('link', { name: /Book a Table/ });
  }
  return page.getByRole('banner').getByRole('link', { name: /Book a Table/ });
}

test('every Book a Table link opens Hospres in a new tab', async ({ page }) => {
  for (const route of ['/', '/venue/', '/book/']) {
    await page.goto(route);
    const links = page.locator('a[data-booking]');
    expect(await links.count()).toBeGreaterThan(0);
    for (const link of await links.all()) {
      await expect(link).toHaveAttribute('href', site.booking.url);
      await expect(link).toHaveAttribute('target', '_blank');
      await expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    }
  }
});

test('the header button opens Hospres and the site stays put', async ({ page, isMobile }) => {
  await page.goto('/');
  const book = await headerBook(page, isMobile);
  await expect(book).toHaveAccessibleName(/opens in a new tab/);
  const [popup] = await Promise.all([page.waitForEvent('popup'), book.click()]);
  await expect(popup).toHaveURL(site.booking.url);
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole('dialog', { name: 'Site menu' })).toBeHidden();
  await expect(page.getByRole('dialog', { name: 'Book a Table' })).toHaveCount(0);
});

test('the booking page offers Hospres, the phone and the email', async ({ page }) => {
  await page.goto('/book/');
  const main = page.getByRole('main');
  await expect(main.getByRole('link', { name: /Book online/ })).toHaveAttribute(
    'href',
    site.booking.url,
  );
  await expect(main.getByRole('link', { name: site.contact.phone })).toHaveAttribute(
    'href',
    `tel:${site.contact.phoneE164}`,
  );
  await expect(main.getByRole('link', { name: site.contact.email })).toHaveAttribute(
    'href',
    `mailto:${site.contact.email}`,
  );
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('Book a Table is still a plain link to Hospres', async ({ page }) => {
    await page.goto('/');
    const book = page.getByRole('banner').getByRole('link', { name: /^Book a Table/ });
    await expect(book).toHaveAttribute('href', site.booking.url);
  });
});
