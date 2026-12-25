import { expect, test } from "@playwright/test";

test("component search follows the URL through client navigation and history", async ({ page }) => {
    const search = page.getByLabel("Search components");
    await page.goto("/components/?date+%26+time");
    await expect(search).toHaveValue("date & time");

    // Follow a same-route link without reloading, so the mounted filter has to clear itself.
    await page.evaluate(() => {
        const link = document.createElement("a");
        link.href = "/components/";
        document.body.append(link);
        link.click();
        link.remove();
    });
    await expect(search).toHaveValue("");
    await expect.poll(() => page.locator(".component-card").count()).toBeGreaterThan(600);
    await page.goBack();
    await expect(search).toHaveValue("date & time");
});

test("a pasted percent sign does not break component search", async ({ page }) => {
    await page.goto("/components/?50%+A&B%2BC");
    await expect(page.getByLabel("Search components")).toHaveValue("50% A&B+C");
});

// The Purpose filter on /components (tasks.md P46-T3): one select, above the search field, counts in its options, and it
// narrows the list. No category pills and no "x of y components" counter.
test("the Purpose filter narrows the component list and combines with search", async ({ page }) => {
    await page.goto("/components/");
    // Core components and the national identifiers are two lists of cards (bin/generate-component-images).
    const items = page.locator(".component-card");
    const total = await items.count();
    expect(total).toBeGreaterThan(600);
    await expect(page.locator(".tag-list")).toHaveCount(0);
    await expect(page.getByRole("status")).toHaveCount(0);
    const purposeBox = await page.getByLabel("Purpose").boundingBox();
    const searchBox = await page.getByLabel("Search components").boundingBox();
    expect(purposeBox!.y).toBeLessThan(searchBox!.y);

    // The page is server-rendered; choose again until the script has hydrated and the choice takes effect.
    await expect(async () => {
        await page.getByLabel("Purpose").selectOption("navigate");
        expect(await items.count()).toBeLessThan(total);
    }).toPass();
    const navigate = await items.count();
    expect(navigate).toBeGreaterThan(0);

    await page.getByLabel("Search components").fill("breadcrumb");
    await expect.poll(() => items.count()).toBeLessThan(navigate);
    expect(await items.count()).toBeGreaterThan(0);

    await page.getByLabel("Purpose").selectOption("");
    await page.getByLabel("Search components").fill("");
    await expect(items).toHaveCount(total);
});
