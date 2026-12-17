import { test, expect, type Page } from "@playwright/test";

// Ported from the SvelteKit examples app's e2e/unsaved-changes.spec.ts (tasks.md P96-T42); the assertions are the same.
// A bar of unsaved changes (tasks.md P96-T18, the Roadmaps tracker's "UnsavedChangesBar"): a labelled region, not a toolbar,
// so each button is its own Tab stop; one live line, so saving, failure and retry are each said once and the bar is not
// announced again; focus stays on the pressed button through saving, failure and retry, and a second activation while
// publishing is refused.

async function open(page: Page) {
    await page.goto("/unsaved-changes");
    await page.waitForLoadState("networkidle");
    return page.getByRole("region", { name: "Unsaved changes" });
}

test("a labelled region with ordinary Tab stops, not a toolbar", async ({ page, browserName }) => {
    const region = await open(page);
    await expect(region).toBeVisible();
    await expect(page.getByRole("toolbar")).toHaveCount(0);
    await region.getByRole("button", { name: "Publish changes" }).focus();
    // WebKit follows the macOS default: Tab skips buttons and links unless "Press Tab to highlight each item" is on, and
    // Option+Tab reaches them.
    await page.keyboard.press(browserName === "webkit" ? "Alt+Tab" : "Tab");
    await expect(region.getByRole("button", { name: "Discard changes" })).toBeFocused();
});

test("only the message is live", async ({ page }) => {
    const region = await open(page);
    await expect(region.locator("[role=status], [role=alert], [aria-live]")).toHaveCount(1);
    await expect(region).not.toHaveAttribute("aria-live", /.*/);
    await expect(region.getByRole("status")).toHaveText("3 changes not yet published.");
});

test("saving, failure and retry keep focus on Publish, and a second press while saving is refused", async ({
    page,
}) => {
    const region = await open(page);
    const publish = region.getByRole("button", { name: "Publish changes" });
    const status = region.getByRole("status");
    const demo = page.locator(".unsaved-changes-demo");
    await publish.focus();
    await page.keyboard.press("Enter");
    await expect(publish).toHaveAttribute("aria-busy", "true");
    await expect(publish).toHaveAttribute("aria-disabled", "true");
    await expect(status).toHaveText("Publishing 3 changes…");
    await page.keyboard.press("Enter");
    await page.keyboard.press("Space");
    await expect(status).toHaveText("Could not publish. Your 3 changes are kept. Try again.");
    await expect(demo).toHaveAttribute("data-attempts", "1");
    await expect(publish).toBeFocused();
    await expect(publish).not.toHaveAttribute("aria-busy", /.*/);

    await page.keyboard.press("Enter");
    await expect(status).toHaveText("All changes published.");
    await expect(demo).toHaveAttribute("data-attempts", "2");
    await expect(publish).toBeFocused();
    await expect(publish).toHaveAttribute("aria-disabled", "true");
});
