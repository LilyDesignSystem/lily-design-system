import { test, expect } from "@playwright/test";

// Controls inside a sortable list's items (tasks.md P77-T4): each item holds a text field and a Remove button. Typing in a
// field types (the list takes no keys of its own), and after a remove focus goes to the next item's Remove button, the new
// last one's when the last was removed, and the "Add a question" button when none are left. Keyboard alone throughout.

const fields = (page: import("@playwright/test").Page) =>
    page.getByRole("list", { name: "Your questions, most important first" }).getByRole("textbox");

test("typing in an item's field types, including the arrow and Home keys", async ({ page }) => {
    await page.goto("/appointment-questions");
    const second = page.getByRole("textbox", { name: "Question 2" });
    await second.focus();
    await page.keyboard.press("End");
    await page.keyboard.type(" And by phone?");
    await page.keyboard.press("Home");
    await page.keyboard.press("ArrowRight");
    await expect(second).toHaveValue("When will I get my blood test results? And by phone?");
    await expect(second).toBeFocused();
    // Tab goes on to that item's own buttons, in order.
    await page.keyboard.press("Tab");
    await expect(page.getByRole("button", { name: "Remove question 2" })).toBeFocused();
});

test("after a remove, focus goes to the next Remove button, then the last, then Add a question", async ({
    page,
}) => {
    await page.goto("/appointment-questions");
    const status = page.getByRole("status");
    await page.getByRole("button", { name: "Remove question 1" }).focus();
    await page.keyboard.press("Enter");
    await expect(fields(page)).toHaveCount(2);
    await expect(fields(page).first()).toHaveValue("When will I get my blood test results?");
    // The next question is now question 1, and its Remove button has focus.
    await expect(page.getByRole("button", { name: "Remove question 1" })).toBeFocused();
    await expect(status).toHaveText("Question removed. Questions left: 2.");

    await page.getByRole("button", { name: "Remove question 2" }).focus();
    await page.keyboard.press("Space");
    await expect(fields(page)).toHaveCount(1);
    await expect(page.getByRole("button", { name: "Remove question 1" })).toBeFocused();

    await page.keyboard.press("Enter");
    await expect(fields(page)).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Add a question" })).toBeFocused();
    await expect(status).toHaveText("Question removed. Questions left: 0.");

    await page.keyboard.press("Enter");
    await expect(page.getByRole("textbox", { name: "Question 1" })).toBeFocused();
});

test("an item with a field moves to the top and keeps its text and the button's focus", async ({
    page,
}) => {
    await page.goto("/appointment-questions");
    const top = page.getByRole("button", { name: "Move question 3 to the top" });
    await top.focus();
    await page.keyboard.press("Enter");
    await expect(fields(page).first()).toHaveValue("Can I drive after the procedure?");
    // The button is now question 1's, at the top, and still has focus.
    const moved = page.getByRole("button", { name: "Move question 1 to the top" });
    await expect(moved).toBeFocused();
    await expect(moved).toHaveAttribute("aria-disabled", "true");
});
