import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

// The licenses page (2026-12-17), rendered from LICENSE.md and LICENSES/{id}/index.md, which bin/sync copies to the site.

const route = "/en-us/licenses/";
const LICENSES = [
    { id: "mit", title: "MIT License" },
    { id: "apache-2.0", title: "Apache License 2.0" },
    { id: "bsd-3-clause", title: "BSD 3-Clause License" },
    { id: "gpl-2.0-only", title: "GNU General Public License v2.0" },
    { id: "gpl-3.0-only", title: "GNU General Public License v3.0" },
    { id: "ogl-uk-3.0", title: "UK Open Government Licence v3.0" },
    { id: "cc-by-sa-4.0", title: "Creative Commons Attribution Share Alike 4.0 International" },
    { id: "cecill-b", title: "CeCILL-B Free Software License Agreement" },
];
const SPDX =
    "MIT OR Apache-2.0 OR GPL-2.0-only OR GPL-3.0-only OR BSD-3-Clause OR OGL-UK-3.0 OR CC-BY-SA-4.0 OR CECILL-B";

test("the footer's Licenses link opens the licenses page", async ({ page }) => {
    await page.goto("/getting-started/");
    const footer = page.getByRole("navigation", { name: "Policies" });
    await footer.getByRole("link", { name: "Licenses", exact: true }).click();
    await expect(page).toHaveURL(new RegExp(`${route}$`));
    await expect(page.getByRole("heading", { level: 1, name: "Licenses" })).toBeVisible();
    await expect(page).toHaveTitle("Licenses — Lily Design System");
});

test("the licenses page shows the SPDX expression and each of the eight full texts", async ({
    page,
}) => {
    await page.goto(route);
    await expect(
        page.locator("main pre", { hasText: `SPDX-License-Identifier: ${SPDX}` }),
    ).toBeVisible();
    const texts = page.locator(".licenses-text");
    await expect(texts).toHaveCount(LICENSES.length);
    for (const [i, { id, title }] of LICENSES.entries()) {
        const section = texts.nth(i);
        await expect(section).toHaveAttribute("id", id);
        await expect(
            section.getByRole("heading", { level: 3, name: title, exact: true }),
        ).toBeVisible();
        // The full text is folded but present, and opens from its summary.
        const details = section.locator("details");
        await expect(details.locator("pre")).toBeHidden();
        await details.locator("summary").click();
        await expect(details.locator("pre")).toBeVisible();
        expect((await details.locator("pre").innerText()).length, id).toBeGreaterThan(500);
    }
    // The contents list jumps to each text; its link names differ from the summary's links to the official pages.
    for (const { id, title } of LICENSES) {
        await expect(
            page.getByRole("link", { name: `Full text of the ${title}`, exact: true }),
        ).toHaveAttribute("href", `#${id}`);
    }
});

test("the licenses page passes axe and has no horizontal scroll at 320px, with every text open", async ({
    page,
}) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto(route);
    await page.waitForLoadState("networkidle");
    await page.locator(".licenses-text details").evaluateAll((all) => {
        for (const d of all) (d as HTMLDetailsElement).open = true;
    });
    const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
    const results = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
        .analyze();
    expect(results.violations.map((v) => v.id)).toEqual([]);
});

test("the site map lists the licenses page", async ({ page }) => {
    await page.goto("/en-001/site-map/");
    await page.getByRole("main").getByRole("link", { name: "Licenses", exact: true }).click();
    await expect(page).toHaveURL(new RegExp(`${route}$`));
});
