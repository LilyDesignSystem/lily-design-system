import { test, expect } from "@playwright/test";

// A sortable list reordered by keyboard alone (tasks.md P77-T1 and P77-T2), ported from the SvelteKit reference. The page reorders a
// keyed list, so the framework may move the focused item's <li>; Chromium then drops focus to <body>. The keys below are
// pressed back to back, with nothing awaited between them: a press that lands on <body> moves nothing and fails the test.

// A retrying check of the order: a framework may render the moves after the key presses return (zoneless Angular does).
const topics = (page: import("@playwright/test").Page) =>
    page.locator(".sortable-priorities-topic");

test("focus stays on the move button, so repeated presses keep moving the item", async ({
    page,
    browserName,
}) => {
    // The published solid-headless this app installs loses a key pressed straight after an upward move in Firefox. Fixed in
    // shared/sortable-focus.ts (tasks.md P77-T1): remove this line once the app installs a release that carries the fix.
    test.fixme(browserName === "firefox", "needs the next solid-headless release");
    await page.goto("/sortable-priorities");
    const list = page.getByRole("list", {
        name: "What you want to talk about, most important first",
    });
    await expect(list.getByRole("listitem")).toHaveCount(5);

    const down = page.getByRole("button", { name: "Move Trouble sleeping down" });
    await down.focus();
    await page.keyboard.press("Enter");
    await page.keyboard.press("Enter");
    await page.keyboard.press("Enter");
    await expect(down).toBeFocused();
    await expect(topics(page)).toHaveText([
        "My new tablets",
        "Blood test results",
        "Pain in my knee",
        "A letter for work",
        "Trouble sleeping",
    ]);
    // At the end the button stays focusable and says it cannot move.
    await expect(down).toHaveAttribute("aria-disabled", "true");
    await page.keyboard.press("Enter");
    await expect(down).toBeFocused();

    const up = page.getByRole("button", { name: "Move Trouble sleeping up" });
    await up.focus();
    await page.keyboard.press("Space");
    await page.keyboard.press("Space");
    await page.keyboard.press("Space");
    await page.keyboard.press("Space");
    await expect(up).toBeFocused();
    await expect(topics(page).first()).toHaveText("Trouble sleeping");
    await expect(up).toHaveAttribute("aria-disabled", "true");
});

test("each move is said in a polite status message", async ({ page }) => {
    await page.goto("/sortable-priorities");
    const status = page.getByRole("status");
    await expect(status).toHaveText("");
    await page.getByRole("button", { name: "Move Pain in my knee up" }).click();
    await expect(status).toHaveText("Pain in my knee moved to position 3 of 5.");
});
