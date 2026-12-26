import { test, expect } from "@playwright/test";

// A sortable list reordered by keyboard alone (tasks.md P77-T1 and P77-T2), ported from the SvelteKit reference. The page reorders a
// keyed list, so the framework may move the focused item's <li>; Chromium then drops focus to <body>. The keys below are
// pressed back to back, with nothing awaited between them: a press that lands on <body> moves nothing and fails the test.

// A retrying check of the order: a framework may render the moves after the key presses return (zoneless Angular does).
const topics = (page: import("@playwright/test").Page) =>
    page.locator(".sortable-priorities-topic");

test("focus stays on the move button, so repeated presses keep moving the item", async ({
    page,
}) => {
    await page.goto("/sortable-priorities");
    // Angular renders on the server first: a key pressed before hydration reaches no handler.
    await page.waitForLoadState("networkidle");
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
    // Angular renders on the server first: a key pressed before hydration reaches no handler.
    await page.waitForLoadState("networkidle");
    const status = page.getByRole("status");
    await expect(status).toHaveText("");
    await page.getByRole("button", { name: "Move Pain in my knee up" }).click();
    await expect(status).toHaveText("Pain in my knee moved to position 3 of 5.");
});

// Deliver both activations in one browser turn, before zoneless Angular can
// refresh the end button. Repeated presses must never wrap or claim position 0.
for (const direction of ["up", "down"] as const) {
    test(`rapid moves stop at the ${direction} boundary`, async ({ page }) => {
        await page.goto("/sortable-priorities");
        await page.waitForLoadState("networkidle");
        const topic = direction === "up" ? "Trouble sleeping" : "Pain in my knee";
        const move = page.getByRole("button", { name: `Move ${topic} ${direction}` });
        await move.focus();
        await move.evaluate((button: HTMLButtonElement) => {
            button.click();
            button.click();
        });
        const position = direction === "up" ? 1 : 5;
        await expect(topics(page).nth(position - 1)).toHaveText(topic);
        await expect(page.getByRole("status")).toHaveText(
            `${topic} moved to position ${position} of 5.`,
        );
        await expect(move).toBeFocused();
        await expect(move).toHaveAttribute("aria-disabled", "true");
    });
}
