import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import gallery from "../src/lib/gallery.json" with { type: "json" };

// The gallery (tasks.md P50-T14): one thumbnail per composed page of the HTML example app, from src/lib/gallery.json,
// which bin/generate-gallery writes and checks.
test("the gallery shows every example page with its name, components and source", async ({
    page,
}) => {
    await page.goto("/gallery/");
    await expect(page.getByRole("heading", { level: 1, name: "Gallery" })).toBeVisible();
    const items = page.locator(".gallery-item");
    await expect(items).toHaveCount(gallery.length);
    for (const entry of gallery) {
        const item = items.filter({
            has: page.getByRole("heading", { level: 2, name: entry.title, exact: true }),
        });
        await expect(item).toHaveCount(1);
        await expect(
            item.getByRole("img", { name: `The ${entry.title} example page` }),
        ).toHaveAttribute("src", entry.image);
        await expect(item.getByRole("link", { name: `Source of ${entry.title}` })).toHaveAttribute(
            "href",
            entry.source,
        );
    }
});

test("every thumbnail loads", async ({ page, request }) => {
    for (const entry of gallery) {
        const response = await request.get(entry.image);
        expect(response.status(), entry.image).toBe(200);
        expect(response.headers()["content-type"]).toContain("image/jpeg");
    }
    await page.goto("/gallery/");
    const first = page.getByRole("img", { name: `The ${gallery[0].title} example page` });
    await expect(first).toHaveJSProperty("complete", true);
    expect(await first.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBe(
        gallery[0].width,
    );
});

test("the gallery passes axe and fits 320px, and the site map links to it", async ({
    page,
}) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto("/gallery/");
    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations.map((v) => v.id)).toEqual([]);
    const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
    await page.goto("/en-001/site-map/");
    await page.getByRole("link", { name: "Gallery of example pages" }).click();
    await expect(page).toHaveURL(/\/gallery\/$/);
});
