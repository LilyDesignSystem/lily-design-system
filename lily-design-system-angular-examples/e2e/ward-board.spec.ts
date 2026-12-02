import { test, expect } from "@playwright/test";

// The ward board, ported from the SvelteKit reference (as in the React app) (e2e/healthcare-pages.spec.ts and e2e/clinic-pages.spec.ts there). axe and
// the responsive sweep cover the page in e2e/accessibility.spec.ts and e2e/responsive.spec.ts.

test("the ward board summarises a change in one status line", async ({ page }) => {
    await page.goto("/ward-board");
    const status = page.getByRole("status");
    await expect(status).toHaveText("1 free, 1 being cleaned, of 4 beds");
    // The button is disabled until the page's script is ready, and press() does not wait for it to be enabled.
    const finish = page.getByRole("button", { name: "Mark cleaning finished" });
    await expect(finish).toBeEnabled();
    await finish.press("Enter");
    await expect(status).toHaveText("2 free, 0 being cleaned, of 4 beds");
    expect(
        await page.locator("main").locator("[aria-live], [role=status], [role=alert]").count(),
    ).toBe(1);
    await expect(page.getByRole("row", { name: /Bed 2/ })).toContainText("Medium");
});

test("P61-T2: a historical snapshot is read-only, unchanged by the current board, and returns focus", async ({
    page,
    browserName,
}) => {
    await page.goto("/ward-board");
    const finish = page.getByRole("button", { name: "Mark cleaning finished" });
    await expect(finish).toBeEnabled();
    await finish.press("Enter");
    await expect(page.getByRole("status")).toHaveText("2 free, 0 being cleaned, of 4 beds");
    const opener = page.getByRole("button", { name: "View the 06:00 snapshot" });
    await opener.focus();
    await page.keyboard.press("Enter");
    const snapshot = page.getByRole("region", {
        name: /^Ward 7 as it was at 14 November 2026, 06:00$/,
    });
    await expect(snapshot.getByRole("heading", { level: 2 })).toBeFocused();
    await expect(snapshot.locator("time")).toHaveAttribute("datetime", "2026-11-14T06:00");
    // The bed the current board just freed is still being cleaned in the snapshot, and its summary is its own.
    await expect(snapshot.getByRole("row", { name: /Bed 3/ })).toContainText("Being cleaned");
    await expect(snapshot.locator(".ward-board-snapshot-summary")).toHaveText(
        "0 free, 1 being cleaned, of 4 beds",
    );
    // No cleaning action, and nothing live, in the past.
    await expect(page.getByRole("button", { name: "Mark cleaning finished" })).toHaveCount(0);
    await expect(
        page.locator("main").locator("[aria-live], [role=status], [role=alert]"),
    ).toHaveCount(0);
    // Tab passes the snapshot's scrollable table region, then reaches the way back. WebKit, like Safari, Tabs past buttons
    // unless Alt is held.
    const back = page.getByRole("button", { name: "Return to the current board" });
    for (let i = 0; i < 3 && !(await back.evaluate((b) => b === document.activeElement)); i++)
        await page.keyboard.press(browserName === "webkit" ? "Alt+Tab" : "Tab");
    await expect(back).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(opener).toBeFocused();
    await expect(page.getByRole("status")).toHaveText("2 free, 0 being cleaned, of 4 beds");
    await expect(page.getByRole("row", { name: /Bed 3/ })).toContainText("Free");
});

test("P53-T11: the ward board names the scope of its list", async ({ page }) => {
    await page.goto("/ward-board");
    await expect(page.locator("main")).toContainText(
        /Ward 7, Riverside Hospital \(invented\), now\. Other wards are not shown\./,
    );
});
