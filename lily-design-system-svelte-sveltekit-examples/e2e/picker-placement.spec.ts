import { test, expect } from "@playwright/test";

// A header picker's list on a phone (reported 2026-12-03: a 52-language menu on a 390 px phone covered its own button and ran
// past the bottom of the screen). Wherever the button sits, the open list must not overlap it and must stay on screen: the
// themes open it on the side with more room and cap it to the room there. Anchor positioning is Chromium's here; Firefox and
// WebKit keep the plain placement under the button.

for (const offset of [20, 280, 380, 520]) {
    for (const name of ["theme", "locale"]) {
        test(`the ${name} picker's list stays clear of its button and on screen, with the button ${offset}px lower`, async ({
            page,
        }) => {
            await page.setViewportSize({ width: 390, height: 800 });
            await page.goto("/");
            await page.addStyleTag({ content: `body { padding-top: ${offset}px !important; }` });
            const root = page.locator(`.${name}-picker`).first();
            const button = root.locator("button").first();
            await button.click();
            const list = root.locator(`.${name}-picker-list`);
            await expect(list).toBeVisible();
            const b = (await button.boundingBox())!;
            const l = (await list.boundingBox())!;
            const below = l.y >= b.y + b.height - 1;
            const above = l.y + l.height <= b.y + 1;
            expect(
                below || above,
                `list ${l.y}-${l.y + l.height} overlaps button ${b.y}-${b.y + b.height}`,
            ).toBe(true);
            expect(l.y).toBeGreaterThanOrEqual(0);
            expect(l.y + l.height).toBeLessThanOrEqual(800);
        });
    }
}
