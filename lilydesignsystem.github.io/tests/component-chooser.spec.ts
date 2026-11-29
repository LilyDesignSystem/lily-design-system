import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

import { LILY_COMPONENTS } from "../src/lib/components.js";

// The component chooser (tasks.md P50-T13): every component is reachable by some pair of answers.
test("every component is reachable from the chooser's answers", async ({ page }) => {
    await page.goto("/components/choose/");
    // The questions work once the page's script has loaded; an answer checked before that is reset by hydration.
    await page.waitForLoadState("networkidle");
    const reached = new Set<string>();
    const purposes = page.locator('input[name="purpose"]');
    const purposeCount = await purposes.count();
    expect(purposeCount).toBe(6);
    for (let p = 0; p < purposeCount; p++) {
        await purposes.nth(p).check();
        const kinds = page.locator('input[name="kind"]');
        const kindCount = await kinds.count();
        for (let k = 0; k < Math.max(kindCount, 1); k++) {
            if (kindCount) await kinds.nth(k).check();
            const paths = await page
                .locator(".component-chooser .component-list-item-link")
                .evaluateAll((links) => links.map((a) => (a as HTMLAnchorElement).pathname));
            expect(paths.length).toBeGreaterThan(0);
            for (const h of paths) reached.add(h.replace(/^\/components\/|\/$/g, ""));
        }
    }
    expect([...reached].sort()).toEqual(LILY_COMPONENTS.map((c) => c.name).sort());
});

test("the answers lead to the fitting components, and words narrow them", async ({ page }) => {
    await page.goto("/components/choose/");
    // The questions work once the page's script has loaded; an answer checked before that is reset by hydration.
    await page.waitForLoadState("networkidle");
    await expect(page.locator('input[name="kind"]')).toHaveCount(0);
    await page.getByLabel(/Collect input/).check();
    await page.getByLabel(/Form fields and choices/).check();
    await page.getByLabel("Narrow by words (optional)").fill("email");
    // The words match a name or a description.
    const items = page.locator(".component-chooser .component-list-item");
    await expect(items.first()).toBeVisible();
    for (const text of await items.allTextContents()) expect(text.toLowerCase()).toContain("email");
    await expect(
        page.locator(".component-chooser .component-list-item-name", { hasText: "email-input" }),
    ).toHaveCount(1);
    // Changing the first answer clears the second.
    await page.getByLabel(/Act or decide/).check();
    await expect(page.locator('input[name="kind"]:checked')).toHaveCount(0);
});

test("the chooser passes axe and does not scroll sideways at 320px", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto("/components/choose/");
    // The questions work once the page's script has loaded; an answer checked before that is reset by hydration.
    await page.waitForLoadState("networkidle");
    await page.getByLabel(/Show information/).check();
    await page.getByLabel(/Tables/).check();
    const results = await new AxeBuilder({ page })
        .include("main")
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
        .analyze();
    expect(results.violations).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
        320,
    );
});
