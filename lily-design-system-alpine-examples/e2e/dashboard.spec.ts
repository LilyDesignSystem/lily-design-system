import { test, expect } from "@playwright/test";

// The dashboard counts its progress, remaining tasks and table from one list.
test("progress, remaining count and the task table agree", async ({ page }) => {
    await page.goto("/dashboard/");
    await expect(page.getByRole("region", { name: "Sprint status" })).toContainText(
        "4 tasks remaining.",
    );
    await expect(page.getByRole("progressbar", { name: "Sprint completion" })).toHaveAttribute(
        "value",
        "20",
    );
    await expect(page.getByText("1 of 5 tasks complete")).toBeVisible();
    const rows = page.getByRole("table", { name: "Sprint tasks" }).locator("tbody tr");
    await expect(rows).toHaveCount(5);
    await expect(rows.filter({ hasText: "Done" })).toHaveCount(1);
});
