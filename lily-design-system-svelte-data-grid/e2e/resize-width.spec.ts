import { test, expect } from "@playwright/test";

// §8.184 in a real browser, which jsdom cannot judge: a table squeezes its columns when they do not all fit, and a column the
// person made wider must still be drawn wider.

for (const layout of ["", "&virtual"])
    test(`a column is drawn wider when its handle is, in a grid too wide for the page${layout ? ", virtualized" : ""}`, async ({
        page,
    }) => {
        await page.goto(`/?resize=20&columns=30${layout}`);
        const header = page.locator("thead th").nth(1);
        const handle = header.getByRole("separator");
        const width = async () => (await header.boundingBox())!.width;
        expect(await width()).toBeLessThan(120);
        const box = (await handle.boundingBox())!;
        await page.mouse.move(box.x + 2, box.y + 4);
        await page.mouse.down();
        await page.mouse.move(box.x + 102, box.y + 4, { steps: 4 });
        await page.mouse.up();
        await expect(handle).toHaveAttribute("aria-valuenow", "220");
        expect(await width()).toBeGreaterThanOrEqual(220);
        for (let i = 0; i < 5; i++) await handle.press("ArrowLeft");
        await expect(handle).toHaveAttribute("aria-valuenow", "140");
        const narrower = await width();
        expect(narrower).toBeGreaterThanOrEqual(140);
        expect(narrower).toBeLessThan(220);
    });
