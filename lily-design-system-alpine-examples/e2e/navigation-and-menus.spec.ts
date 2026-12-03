import { test, expect } from "@playwright/test";

// Navigation and menus by keyboard: the menu bar, its popover menus and the toolbar follow the WAI-ARIA keyboard patterns.
test("the menu bar opens a menu with Down, moves in it, and Escape returns to its item", async ({
    page,
}) => {
    await page.goto("/navigation-and-menus/");
    const bar = page.getByRole("menubar", { name: "Application menu bar" });
    const file = bar.getByRole("menuitem", { name: "File" });
    await file.focus();
    await page.keyboard.press("ArrowRight");
    const edit = bar.getByRole("menuitem", { name: "Edit" });
    await expect(edit).toBeFocused();
    await expect(file).toHaveAttribute("tabindex", "-1");
    await page.keyboard.press("ArrowDown");
    await expect(edit).toHaveAttribute("aria-expanded", "true");
    const menu = page.getByRole("menu", { name: "Edit" });
    await expect(menu.getByRole("menuitem", { name: "Undo" })).toBeFocused();
    await page.keyboard.press("ArrowUp");
    await expect(menu.getByRole("menuitem", { name: "Paste" })).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(menu).toBeHidden();
    await expect(edit).toBeFocused();
    await expect(edit).toHaveAttribute("aria-expanded", "false");
    await page.keyboard.press("Enter");
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Enter");
    await expect(page.getByRole("status").first()).toHaveText(
        "Chose Redo (nothing happens in this example).",
    );
    await expect(edit).toBeFocused();
});

test("a click outside closes a menu, and its menu bar item says so", async ({ page }) => {
    await page.goto("/navigation-and-menus/");
    const file = page
        .getByRole("menubar", { name: "Application menu bar" })
        .getByRole("menuitem", { name: "File" });
    await file.click();
    await expect(page.getByRole("menu", { name: "File" })).toBeVisible();
    await expect(file).toHaveAttribute("aria-expanded", "true");
    // Light dismiss: the popover closes itself, and the toggle event tells the page.
    await page.getByRole("heading", { name: "Document toolbar" }).click();
    await expect(page.getByRole("menu", { name: "File" })).toBeHidden();
    await expect(file).toHaveAttribute("aria-expanded", "false");
});

test("the toolbar has one tab stop, arrow keys move in it, and its buttons say whether they are pressed", async ({
    page,
}) => {
    await page.goto("/navigation-and-menus/");
    const toolbar = page.getByRole("toolbar", { name: "Document toolbar" });
    const bold = toolbar.getByRole("button", { name: "Bold" });
    await bold.focus();
    await page.keyboard.press("Space");
    await expect(bold).toHaveAttribute("aria-pressed", "true");
    await page.keyboard.press("End");
    const right = toolbar.getByRole("button", { name: "Align right" });
    await expect(right).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(right).toHaveAttribute("aria-pressed", "true");
    await expect(toolbar.getByRole("button", { name: "Align left" })).toHaveAttribute(
        "aria-pressed",
        "false",
    );
    await expect(toolbar.locator("[tabindex='0']")).toHaveCount(1);
    await expect(toolbar.getByRole("button", { name: "Strikethrough" })).toHaveAttribute(
        "aria-disabled",
        "true",
    );
});

test("the mobile menu is a disclosure", async ({ page }) => {
    await page.goto("/navigation-and-menus/");
    const toggle = page.getByRole("button", { name: "Menu", exact: true });
    await expect(page.getByRole("navigation", { name: "Mobile navigation" })).toBeHidden();
    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    await expect(
        page.getByRole("navigation", { name: "Mobile navigation" }).getByRole("link"),
    ).toHaveCount(7);
});
