import { test, expect } from "@playwright/test";

// The clinic flow board, ported from the SvelteKit reference (as in the React app) (e2e/clinic-pages.spec.ts there). axe and the responsive sweep
// cover the page in e2e/accessibility.spec.ts and e2e/responsive.spec.ts.

test.describe("flow board", () => {
    test("statuses, priority and an overdue wait are words, and nothing animates", async ({
        page,
    }) => {
        await page.goto("/flow-board");
        const table = page.getByRole("table", { name: "Today's appointments" });
        await expect(table).toContainText("Arrived, waiting");
        await expect(table).toContainText("Urgent");
        const overdue = page.locator("tr[data-overdue]");
        await expect(overdue).toHaveCount(1);
        await expect(overdue).toContainText("Waiting over 20 minutes");
        await expect(page.locator("time.duration-view").first()).toHaveAttribute(
            "datetime",
            /^PT\d+M$/,
        );
        // The Refresh button waits for the page's script, and its own colour transition as it becomes enabled is not the board
        // moving: finite transitions are let finish first. A blink, which never finishes, is still counted.
        await expect(page.getByRole("button", { name: "Refresh" })).toBeEnabled();
        const animations = await page.evaluate(async () => {
            await Promise.all(
                document
                    .getAnimations()
                    .filter((a) => a.effect?.getComputedTiming().iterations !== Infinity)
                    .map((a) => a.finished),
            );
            return document.getAnimations().length;
        });
        expect(animations).toBe(0);
    });

    test("the board changes only on Refresh, says so once, and focus stays on the button", async ({
        page,
    }) => {
        await page.goto("/flow-board");
        const before = await page.locator("tbody").textContent();
        await page.waitForTimeout(1500);
        expect(await page.locator("tbody").textContent()).toBe(before);
        const refresh = page.getByRole("button", { name: "Refresh" });
        await expect(refresh).toBeEnabled();
        await refresh.focus();
        await page.keyboard.press("Enter");
        await expect(page.getByRole("status")).toContainText("Updated:");
        await expect(refresh).toBeFocused();
        expect(await page.locator("tbody").textContent()).not.toBe(before);
    });
});

test("P53-T11: the flow board names the scope of its list", async ({ page }) => {
    await page.goto("/flow-board");
    await expect(page.locator("main")).toContainText(
        /Riverside Clinic outpatients \(invented\), today only/,
    );
});
