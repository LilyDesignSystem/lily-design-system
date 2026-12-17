import { test, expect, type Page } from "@playwright/test";

// Ported from the SvelteKit examples app's e2e/expandable-rows.spec.ts (tasks.md P96-T42); the assertions are the same.
// Expandable rows and long text (tasks.md P96-T15, the Roadmaps tracker's "Reading and editing records"): a native list
// with a disclosure button per row and independent row actions; "Show more" offered only when the caller's clamp clips
// the text, measured again after a resize, a language change and a font load, keeping the focused collapse button.

async function open(page: Page) {
    await page.goto("/expandable-rows");
    await page.waitForLoadState("networkidle");
    return page.getByRole("list", { name: "Roadmap items" });
}

// Keeps a text's box at its present size, so only the trigger under test (new text, a font) can show a change: a resize
// observer alone would also catch the box growing.
async function pin(page: Page, testId: string) {
    await page.evaluate((id) => {
        const body = document.querySelector<HTMLElement>(`[data-testid=${id}] .clipped-text-body`);
        if (body) body.style.blockSize = `${body.getBoundingClientRect().height}px`;
    }, testId);
}

const rowTitle = "Shared care record for urgent care";

test("each row is a list item with a disclosure button, and its actions never toggle it", async ({
    page,
}) => {
    const list = await open(page);
    await expect(list).toHaveJSProperty("tagName", "UL");
    await expect(list.getByRole("listitem")).toHaveCount(3);
    const toggle = list.getByRole("button", { name: new RegExp(`^${rowTitle}`) });
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    // The row's own actions keep their own targets.
    await list.getByRole("button", { name: `Edit ${rowTitle}` }).click();
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await expect(page.getByRole("status").first()).toHaveText(`Editing ${rowTitle}.`);
    // A pointer press on the summary opens the row.
    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    const panel = page.locator(`#${await toggle.getAttribute("aria-controls")}`);
    await expect(panel).toContainText("medicines and allergies");
    // Moving the open row keeps it open: open rows are kept by id.
    await list.getByRole("button", { name: `Move up ${rowTitle}` }).click();
    await expect(list.getByRole("listitem").first()).toContainText(rowTitle);
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
});

test("the keyboard opens and closes a row, and Tab reaches each action on its own", async ({
    page,
}) => {
    const list = await open(page);
    const toggle = list.getByRole("button", { name: new RegExp(`^${rowTitle}`) });
    await toggle.focus();
    await page.keyboard.press("Enter");
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    await page.keyboard.press("Tab");
    await expect(list.getByRole("button", { name: `Move up ${rowTitle}` })).toBeFocused();
    await page.keyboard.press("Shift+Tab");
    await page.keyboard.press("Space");
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await expect(toggle).toBeFocused();
});

test("Show more is offered only while the clamp clips the text, measured again on resize", async ({
    page,
}) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await open(page);
    const long = page.getByTestId("long-summary");
    // Two lines at this width: nothing is clipped, so nothing is offered.
    await expect(long.getByRole("button")).toHaveCount(0);
    await page.setViewportSize({ width: 320, height: 900 });
    await expect(long.getByRole("button", { name: "Show more of the summary" })).toBeVisible();
    await expect(long.locator(".clipped-text")).toHaveAttribute("data-clipped", "");
    await page.setViewportSize({ width: 1280, height: 900 });
    await expect(long.getByRole("button")).toHaveCount(0);
});

test("a language change measures again", async ({ page }) => {
    await open(page);
    const short = page.getByTestId("short-summary");
    await expect(short.getByRole("button")).toHaveCount(0);
    await pin(page, "short-summary");
    await page.getByLabel("Language").selectOption("cy");
    await expect(short.getByRole("button", { name: "Dangos mwy o'r crynodeb" })).toBeVisible();
    await page.getByLabel("Iaith").selectOption("en");
    await expect(short.getByRole("button")).toHaveCount(0);
});

test("a font load measures again, even when the clamped box keeps its size", async ({ page }) => {
    await open(page);
    const short = page.getByTestId("short-summary");
    await expect(short.getByRole("button")).toHaveCount(0);
    await pin(page, "short-summary");
    // Wider letters, as a web font that loads late might have: the clamped box keeps its height, so no resize is seen.
    await page.evaluate(() => {
        const body = document.querySelector<HTMLElement>(
            "[data-testid=short-summary] .clipped-text-body",
        );
        if (body) body.style.letterSpacing = "3em";
    });
    await page.waitForTimeout(100);
    await page.evaluate(() => document.fonts.dispatchEvent(new Event("loadingdone")));
    await expect(short.getByRole("button", { name: "Show more of the summary" })).toBeVisible();
});

test("the focused Show less stays after the text fits, until focus leaves it", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 900 });
    await open(page);
    const long = page.getByTestId("long-summary");
    const more = long.getByRole("button", { name: "Show more of the summary" });
    await more.focus();
    await page.keyboard.press("Enter");
    const less = long.getByRole("button", { name: "Show less of the summary" });
    await expect(less).toBeFocused();
    await expect(less).toHaveAttribute("aria-expanded", "true");
    // Now the text would fit: Show less stays while open.
    await page.setViewportSize({ width: 1280, height: 900 });
    await expect(less).toBeVisible();
    await expect(less).toBeFocused();
    await page.keyboard.press("Enter");
    // Closed and the text fits, but the button keeps focus and its place until the person moves on.
    const toggle = long.getByRole("button");
    await expect(toggle).toBeFocused();
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await page.keyboard.press("Shift+Tab");
    await expect(long.getByRole("button")).toHaveCount(0);
});
