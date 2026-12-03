import { test, expect } from "@playwright/test";

// The tabbed interface: tabs and accordion on their WAI-ARIA patterns.
test("arrow keys move and select tabs, showing only the selected panel", async ({ page }) => {
    await page.goto("/tabbed-interface/");
    const all = page.getByRole("tab", { name: "All" });
    const unread = page.getByRole("tab", { name: "Unread 3" });
    await expect(all).toHaveAttribute("aria-selected", "true");
    await all.focus();
    await page.keyboard.press("ArrowRight");
    await expect(unread).toBeFocused();
    await expect(unread).toHaveAttribute("aria-selected", "true");
    await expect(page.getByRole("tabpanel", { name: "Unread 3" })).toBeVisible();
    await expect(page.getByRole("tabpanel", { name: "All" })).toBeHidden();
    await page.keyboard.press("Home");
    await expect(all).toBeFocused();
    await expect(page.getByRole("tabpanel", { name: "All" }).getByRole("heading")).toHaveCount(4);
});

test("an accordion button inside its heading shows and hides its section", async ({ page }) => {
    await page.goto("/tabbed-interface/");
    const panel = page.getByRole("tabpanel", { name: "All" });
    const button = panel.getByRole("heading", { name: /Disk space low/ }).getByRole("button");
    await expect(button).toHaveAttribute("aria-expanded", "false");
    await expect(panel.getByText("Less than 10% remaining.")).toBeHidden();
    await button.press("Enter");
    await expect(button).toHaveAttribute("aria-expanded", "true");
    await expect(panel.getByRole("region", { name: /Disk space low/ })).toContainText(
        "Less than 10% remaining.",
    );
});
