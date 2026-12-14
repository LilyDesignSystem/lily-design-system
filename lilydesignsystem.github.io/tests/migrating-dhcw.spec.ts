import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

// The DHCW migration page (2026-12-14), rendered from locales/en-gb/migrating/dhcw-design-system/index.md.

const route = "/en-gb/migrating/dhcw-design-system/";

test("the DHCW migration page renders, passes axe and fits 320px", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto(route);
    await expect(
        page.getByRole("heading", {
            level: 1,
            name: "Migrating from the DHCW Design System to Lily",
        }),
    ).toBeVisible();
    for (const name of ["Actions", "Forms", "Content", "Page furniture and navigation"]) {
        await expect(page.getByRole("heading", { level: 2, name })).toBeVisible();
    }
    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations.map((v) => v.id)).toEqual([]);
    const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
});

test("every component link on the DHCW migration page opens a component page", async ({ page }) => {
    await page.goto(route);
    const hrefs = await page.$$eval(".doc-render a[href]", (as) =>
        as.map((a) => a.getAttribute("href")!),
    );
    expect(hrefs.filter((h) => !/^(https?:|mailto:|#|\/)/.test(h))).toEqual([]);
    const components = [...new Set(hrefs.filter((h) => h.startsWith("/components/")))];
    expect(components.length).toBeGreaterThan(60);
    for (const href of components) {
        const response = await page.request.get(href);
        expect(response.status(), href).toBe(200);
    }
});

test("the site map lists the DHCW migration page", async ({ page }) => {
    await page.goto("/en-001/site-map/");
    await page
        .getByRole("link", { name: "Migrating from the DHCW Design System", exact: true })
        .click();
    await expect(page).toHaveURL(new RegExp(`${route}$`));
});
