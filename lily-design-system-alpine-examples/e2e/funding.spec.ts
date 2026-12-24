import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { readFileSync } from "node:fs";

// A funding ledger and a grant evidence page (tasks.md P54-T8), ported from the SvelteKit reference, as in the React and HTML apps. Invented charity and
// figures.

test.beforeEach(async ({ page }) => {
    await page.goto("/funding/");
    await expect(page.getByRole("button", { name: "Download the estimate as CSV" })).toBeEnabled();
});

test("a EUR 100 pledge with one EUR 25 payment shows 25 received and 75 outstanding, in EUR", async ({
    page,
}) => {
    const row = page
        .getByRole("table", { name: "Pledges, in their original currency" })
        .getByRole("row", { name: /A Foundation/ });
    await expect(row.getByRole("cell")).toHaveText([
        "€100.00",
        "Four quarterly payments of €25",
        "€25.00",
        "€75.00",
    ]);
    const gbp = page.getByRole("row", { name: /B Trust/ });
    await expect(gbp.getByRole("cell")).toHaveText(["£500.00", "One payment", "£0.00", "£500.00"]);
});

test("grants recommended, awarded and paid out are kept apart, each in words when empty", async ({
    page,
}) => {
    const table = page.getByRole("table", { name: "Grants by stage" });
    await expect(table.getByRole("row", { name: /Reading club/ }).getByRole("cell")).toHaveText([
        "£3,000.00",
        "£3,000.00",
        "£1,500.00",
    ]);
    await expect(
        table.getByRole("row", { name: /Winter warm space/ }).getByRole("cell"),
    ).toHaveText(["£2,000.00", "Not awarded yet", "Nothing paid out yet"]);
    await expect(table).not.toContainText("Total");
});

test("the modelled estimate carries its version, units and uncertainty in the chart, the table and the download", async ({
    page,
}) => {
    await expect(
        page.getByRole("img", {
            name: /an estimate of 1,200 children \(80% interval 900 to 1,600\), Reach model version 2\.1/,
        }),
    ).toBeVisible();
    const table = page.getByRole("table", { name: /a modelled estimate, not a count/ });
    await expect(table).toContainText("900 to 1,600 children");
    await expect(table).toContainText("Reach model version 2.1 (invented), run 20 November 2026");
    const [download] = await Promise.all([
        page.waitForEvent("download"),
        page.getByRole("button", { name: "Download the estimate as CSV" }).click(),
    ]);
    const csv = readFileSync(await download.path(), "utf-8");
    expect(csv).toContain("measure,units,model,central,low,high,interval");
    expect(csv).toContain(
        'children,"Reach model version 2.1 (invented), run 20 November 2026",1200,900,1600,80% interval',
    );
});

test("passes axe, and does not scroll sideways at 320px", async ({ page }) => {
    // A button that has just been enabled fades to its colour, and axe would measure it half way.
    await page.waitForFunction(() =>
        document.getAnimations().every((a) => a.playState !== "running"),
    );
    const { violations } = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
        .analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target[0]).join(", ")}`)).toEqual(
        [],
    );
    await page.setViewportSize({ width: 320, height: 900 });
    expect(
        await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
    ).toBeLessThanOrEqual(0);
});
