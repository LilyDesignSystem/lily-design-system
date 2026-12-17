import { test, expect } from "@playwright/test";
import { exposedText, spoken } from "./exposed-text";

// Hidden labels keep their space in the text Chromium exposes (tasks.md P96-T41, P96-T55): the Angular example app's port of
// lily-design-system-svelte-headless/browser-tests/hidden-text-separators.browser.ts, run against this app's own components
// and theme. A view's hidden label is read before its visible value ("Age 3 weeks 2 days"); a plain space at the edge of
// the clipped hidden span is dropped from the text Orca reads ("Age3 weeks"), and only a no-break space survives. The
// accessible name keeps a space either way, so this reads the exposed text runs. It fails when a component's no-break
// space is replaced by a plain one. Chromium only: it uses the DevTools protocol.

test.skip(({ browserName }) => browserName !== "chromium", "reads Chromium's accessibility tree");

const cases: [string, string][] = [
    ["age-view", "Age 3 weeks 2 days"],
    ["age-view-cy", "Oed 3 wythnos 2 ddiwrnod"],
    ["citation", "Source: NICE guideline NG136"],
    ["duration-view", "Length of stay 3 days 4 hours"],
    ["early-warning-score-view", "Early warning score NEWS2"],
    ["iban-view", "IBAN GB82 WEST 1234 5698 7654 32"],
    ["measurement-instance-view", "Blood pressure 120/80 mmHg"],
    ["measurement-system-view", "Measurement system Metric"],
    ["measurement-unit-view", "Unit kilograms"],
    ["medication-view", "Medicine Amoxicillin"],
    ["net-promoter-score-view", "Net Promoter Score 42"],
    ["observation-view", "Potassium 5.4"],
    ["record-provenance-view", "Provenance Signed"],
    ["red-amber-green-view", "Status Amber"],
    ["red-orange-yellow-green-blue-view", "Rating Yellow"],
    ["review-date", "Next review: 15 January 2027"],
    ["status-tag", "Status: Completed"],
    ["status-tag-cy", "Statws: Wedi'i gwblhau"],
    ["theme-view", "Theme Dark"],
    ["warning-text", "Warning You can be fined"],
];

test("each hidden label is spaced from its value in the exposed text", async ({ page }) => {
    await page.goto("/hidden-text-separators");
    await page.waitForLoadState("networkidle");
    for (const [name, expected] of cases) {
        const target = page.locator(`[data-case="${name}"]`);
        await expect(target, name).toHaveCount(1);
        // The theme hides the label: it is clipped to a 1px box, so the separator depends on the markup alone.
        const width = await target
            .locator(".screen-reader-span")
            .first()
            .evaluate((el) => el.getBoundingClientRect().width);
        expect(width, name).toBeLessThanOrEqual(1);
        expect.soft(spoken(await exposedText(page, target)), name).toContain(expected);
    }
});
