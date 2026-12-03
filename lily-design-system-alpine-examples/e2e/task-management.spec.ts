import { test, expect } from "@playwright/test";

// Task management: progress, counts and the overview all follow the one task list.
test("adding and completing tasks updates the progress, counts and overview", async ({ page }) => {
    await page.goto("/task-management/");
    const progress = page.getByRole("progressbar", { name: "Overall completion" });
    await expect(progress).toHaveAttribute("value", "40");
    await page.getByLabel("New task").fill("Review the release notes");
    await page.getByLabel("Priority").selectOption("high");
    await page.keyboard.press("Enter");
    await expect(page.getByRole("status")).toHaveText("Added Review the release notes.");
    await expect(progress).toHaveAttribute("value", "33");
    await expect(page.getByText("High: 3")).toBeVisible();
    await page.getByRole("checkbox", { name: "Review the release notes" }).check();
    await expect(page.getByRole("status")).toHaveText("Review the release notes marked done.");
    await expect(progress).toHaveAttribute("value", "50");
    await page.getByRole("checkbox", { name: "Show completed tasks" }).uncheck();
    await expect(
        page.getByRole("list", { name: "Project tasks" }).getByRole("listitem"),
    ).toHaveCount(3);
});

test("an empty task is not added, and says why", async ({ page }) => {
    await page.goto("/task-management/");
    await page.getByRole("button", { name: "Add task" }).click();
    await expect(page.getByRole("status")).toHaveText("Enter a task to add.");
    await expect(
        page.getByRole("list", { name: "Project tasks" }).getByRole("listitem"),
    ).toHaveCount(5);
});
