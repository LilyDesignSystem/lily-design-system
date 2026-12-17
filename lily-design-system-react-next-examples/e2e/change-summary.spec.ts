import { test, expect, type Page } from "@playwright/test";

// Ported from the SvelteKit examples app's e2e/change-summary.spec.ts (tasks.md P96-T42); the assertions are the same.
// A summary list and a change summary (tasks.md P96-T18, the Roadmaps tracker's "SummaryList and ChangeSummary"): an
// addition, a removal and a reorder listed together in the page's order and said in words; every action sits in its own row
// and names what it acts on; a long address keeps its lines and fits at 320px.

async function open(page: Page) {
    await page.goto("/change-summary");
    await page.waitForLoadState("networkidle");
}

test("an addition, a removal and a reorder, in order and in words", async ({ page }) => {
    await open(page);
    const list = page.getByRole("list", { name: "What changes when you publish" });
    const items = list.getByRole("listitem");
    await expect(items).toHaveCount(4);
    await expect(items.nth(0)).toContainText("Now");
    await expect(items.nth(0)).toContainText("Order changed: Eye care moved from 3rd to 1st");
    await expect(items.nth(1)).toContainText("Dental services");
    await expect(items.nth(1)).toContainText("Removed");
    await expect(items.nth(2)).toContainText("Changed: Title, Tags");
    await expect(items.nth(3)).toContainText("Community pharmacy prescribing");
    await expect(items.nth(3)).toContainText("Added");
    expect(await items.evaluateAll((li) => li.map((e) => e.getAttribute("data-change")))).toEqual([
        "moved",
        "removed",
        "changed",
        "added",
    ]);
    await expect(items.nth(2).locator(".change-summary-name")).toHaveAttribute("lang", "cy");
});

test("each action is in its own row and names what it acts on", async ({ page }) => {
    await open(page);
    const review = page.getByRole("link", { name: "Review Dental services" });
    await expect(review).toHaveCount(1);
    await expect(page.getByRole("listitem").filter({ has: review })).toContainText("Removed");
    // A change with no action has none.
    await expect(
        page.getByRole("listitem").filter({ hasText: "Changed: Title, Tags" }).getByRole("link"),
    ).toHaveCount(0);

    const address = page.getByRole("link", { name: "Change address" });
    const row = page.locator(".summary-list-item").filter({ has: address });
    await expect(row.locator("dt")).toHaveText("Address");
    await expect(
        page
            .locator(".summary-list-item")
            .filter({ has: page.getByRole("link", { name: "Change role" }) })
            .locator("dt"),
    ).toHaveText("Role");
});

test("a long address keeps its lines and fits at 320px", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await open(page);
    const address = page.locator(".summary-list address");
    expect((await address.innerText()).split("\n").filter((l) => l.trim())).toEqual([
        "Tŷ Glan-yr-Afon, 21 Cowbridge Road East",
        "Caerdydd / Cardiff",
        "CF11 9AD",
    ]);
    const box = (await address.boundingBox())!;
    expect(box.x + box.width).toBeLessThanOrEqual(320);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
        320,
    );
});
