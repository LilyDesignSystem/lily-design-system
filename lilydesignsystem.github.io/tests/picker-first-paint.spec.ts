import { expect, test, type Page } from '@playwright/test';

// P95-T18: the header's picker buttons had no size at first paint. The theme stylesheet that sizes them (the
// :where(.theme-picker-button, ...) rules in every themes/*.css) was only added by the ThemePicker after hydration, so
// the buttons first painted at the browser's default button size and then resized about a second later. The theme
// link is now in the page's head (src/app.html), so the buttons have their final size in the first paint.

const BUTTONS = '.site-header .site-preferences :is([class$="-picker-button"], [class*="-picker-button "])';

type Box = { x: number; y: number; width: number; height: number };

async function buttonBoxes(page: Page): Promise<Box[]> {
  return page.locator(BUTTONS).evaluateAll((els) =>
    els.map((el) => {
      const r = el.getBoundingClientRect();
      return { x: r.x, y: r.y, width: r.width, height: r.height };
    })
  );
}

function expectSameBoxes(before: Box[], after: Box[]) {
  expect(after.length).toBe(before.length);
  for (const [i, box] of before.entries()) {
    for (const key of ['x', 'y', 'width', 'height'] as const) {
      expect(Math.abs(after[i][key] - box[key]), `button ${i} ${key}`).toBeLessThanOrEqual(0.5);
    }
  }
}

// A slow theme stylesheet makes a late arrival visible: before the fix, the page painted without it.
async function slowThemes(page: Page) {
  await page.route('**/assets/themes/*.css', async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 800));
    await route.continue();
  });
}

for (const colorScheme of ['light', 'dark'] as const) {
  test.describe(`header picker buttons (${colorScheme} device)`, () => {
    test.use({ colorScheme });

    test('P95-T18: the buttons have the same boxes without JavaScript as after hydration', async ({ browser, page }) => {
      const noScript = await browser.newContext({ javaScriptEnabled: false, colorScheme, locale: 'zu-ZA' });
      const staticPage = await noScript.newPage();
      await staticPage.goto('/');
      await staticPage.waitForLoadState('load');
      const before = await buttonBoxes(staticPage);
      await noScript.close();
      expect(before.length).toBeGreaterThanOrEqual(4);

      await page.goto('/');
      await expect(page.locator('html')).toHaveAttribute('data-theme', colorScheme);
      await page.waitForLoadState('networkidle');
      // Without JavaScript the page has the light theme; the dark theme sizes the buttons the same.
      expectSameBoxes(before, await buttonBoxes(page));
    });

    test('P95-T18: the header does not shift while the page loads and hydrates', async ({ page }) => {
      await slowThemes(page);
      // Every layout shift that moves something in the site header, summed (the CLS score of the header alone).
      await page.addInitScript(() => {
        const win = window as unknown as { __headerShift: number };
        win.__headerShift = 0;
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries() as unknown as { value: number; sources?: { node?: Node | null }[] }[]) {
            const inHeader = (entry.sources ?? []).some((source) => {
              const node = source.node;
              const element = node instanceof Element ? node : node?.parentElement;
              return !!element?.closest('.site-header');
            });
            if (inHeader) win.__headerShift += entry.value;
          }
        }).observe({ type: 'layout-shift', buffered: true });
      });
      // The boxes of the first frame that paints the buttons: animation frames run just before each rendering, never
      // while a render-blocking stylesheet is loading, so the first frame that finds the buttons is their first paint.
      await page.addInitScript((selector) => {
        const win = window as unknown as { __firstBoxes?: { x: number; y: number; width: number; height: number }[] };
        const look = () => {
          const buttons = [...document.querySelectorAll(selector)];
          if (buttons.length === 0) return requestAnimationFrame(look);
          win.__firstBoxes = buttons.map((el) => {
            const r = el.getBoundingClientRect();
            return { x: r.x, y: r.y, width: r.width, height: r.height };
          });
        };
        requestAnimationFrame(look);
      }, BUTTONS);
      await page.goto('/', { waitUntil: 'commit' });
      const first = await page.waitForFunction(() => (window as unknown as { __firstBoxes?: Box[] }).__firstBoxes).then((h) => h.jsonValue());
      await expect(page.locator('html')).toHaveAttribute('data-theme', colorScheme);
      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(300);
      expectSameBoxes(first, await buttonBoxes(page));

      const headerShift = await page.evaluate(() => (window as unknown as { __headerShift: number }).__headerShift);
      expect(headerShift).toBeLessThan(0.01);
    });
  });
}

test('P95-T18: a kept theme is in the head before hydration, and the picker keeps managing that one link', async ({ page, context, baseURL }) => {
  await context.addCookies([{ name: 'lily-theme', value: 'nord', url: baseURL! }]);
  await page.addInitScript(() => {
    // Read in the first animation frame, before the app's scripts have run.
    requestAnimationFrame(() => {
      (window as unknown as { __firstTheme: string }).__firstTheme =
        document.querySelector('link[data-lily-theme-picker="theme"]')?.getAttribute('href') ?? '';
    });
  });
  await page.goto('/');
  expect(await page.waitForFunction(() => (window as unknown as { __firstTheme?: string }).__firstTheme).then((h) => h.jsonValue())).toBe('/assets/themes/nord.css');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'nord');
  await page.waitForLoadState('networkidle');
  const links = page.locator('link[data-lily-theme-picker="theme"]');
  await expect(links).toHaveCount(1);
  await expect(links).toHaveAttribute('href', '/assets/themes/nord.css');

  // Switching still works: the picker swaps the same link's href.
  await page.locator('.site-header .theme-picker-button').click();
  await page.locator('.site-header .theme-picker [role="option"]', { hasText: /^Dracula$/ }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dracula');
  await expect(links).toHaveCount(1);
  await expect(links).toHaveAttribute('href', '/assets/themes/dracula.css');
});
