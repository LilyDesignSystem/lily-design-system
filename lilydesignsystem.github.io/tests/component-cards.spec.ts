import { expect, test } from "@playwright/test";

// Component cards on /components/: every component is a card with its own image (bin/generate-component-images).
test("every component is a card whose image loads and whose link is its name", async ({
    page,
    request,
}) => {
    await page.goto("/components/");
    const cards = page.locator(".component-card");
    expect(await cards.count()).toBeGreaterThan(600);

    const alert = page.locator('ul[aria-label="Component list"] .component-card', {
        has: page.getByRole("link", { name: "alert", exact: true }),
    });
    const image = alert.locator("img");
    await expect(image).toHaveAttribute("src", "/assets/images/components/alert/alert@600x400.svg");
    // Decoration beside the name: an empty alt, so a screen reader hears the link "alert" once.
    await expect(image).toHaveAttribute("alt", "");
    await image.scrollIntoViewIfNeeded();
    await expect
        .poll(() => image.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth))
        .toBe(600);

    // The national identifiers follow in their own list and share one image.
    const national = page.locator('ul[aria-label="National identifier list"] .component-card');
    expect(await national.count()).toBeGreaterThan(150);

    // No card points at a missing image.
    const sources = await page
        .locator(".component-card img")
        .evaluateAll((els) => els.map((el) => el.getAttribute("src")!));
    expect(new Set(sources).size).toBe(sources.length);
    for (const src of [
        sources[0],
        sources[Math.floor(sources.length / 2)],
        sources[sources.length - 1],
    ])
        expect((await request.get(src)).status()).toBe(200);
});

test("the whole card is the link's target, and the cards reflow at 320px", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto("/components/");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
        320,
    );
    const card = page.locator(".component-card").first();
    // The card must be on screen whole: the mouse cannot press below the viewport.
    await card.evaluate((el) => el.scrollIntoView({ block: "center" }));
    const box = (await card.boundingBox())!;
    // A press on the description, outside the link's text, still follows the link.
    await page.mouse.click(box.x + box.width / 2, box.y + box.height - 12);
    await expect(page).toHaveURL(/\/components\/accordion-checkbox\/$/);
});
