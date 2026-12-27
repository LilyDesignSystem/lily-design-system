import { test, expect, type Page } from '@playwright/test';

// A translated page loads its own language and no other (tasks.md P99-T19): the page bodies were once one
// script of 2.9 MB gzipped, holding every translation. In-site navigation is checked too, because the preload
// list in the app entry names stylesheets only, and SvelteKit's router has to load the rest itself.

const hydrated = (page: Page) => expect(page.locator('html')).toHaveAttribute('data-theme', /.+/);

test('a translated page downloads its own language only', async ({ page }) => {
  const scripts: Promise<string>[] = [];
  page.on('response', (response) => {
    if (response.url().endsWith('.js')) scripts.push(response.text());
  });
  await page.goto('/cy-gb/about/');
  await hydrated(page);
  await page.waitForLoadState('networkidle');
  const all = (await Promise.all(scripts)).join('\n');
  // Page headings from src/lib/pages/why/{cy,de,fr}.html.
  expect(all).toContain('Yr achos dros Lily');
  expect(all).not.toContain('Das Argument für Lily');
  expect(all).not.toContain('Les arguments en faveur de Lily');
});

test('in-site navigation renders the next page, with its stylesheet, without reloading', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/cy-gb/about/');
  await hydrated(page);
  await page.evaluate(() => Object.assign(window, { sameDocument: true }));

  await page.locator('footer a[href="/cy-gb/why/"]').click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Yr achos dros Lily');

  // The home page has a stylesheet of its own.
  await page.locator('header a.site-brand').click();
  await expect(page).toHaveURL(/\/cy-gb\/$/);
  await expect(page.locator('link[rel="stylesheet"][href*="HomeTiles"]')).toHaveCount(1);
  expect(await page.evaluate(() => 'sameDocument' in window)).toBe(true);
  expect(errors).toEqual([]);
});
