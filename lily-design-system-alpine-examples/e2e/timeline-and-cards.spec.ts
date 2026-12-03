import { test, expect } from "@playwright/test";

// Timeline and cards: the date range filters the milestones, the count says how many show, and the summary counts them all.
test("narrowing the date range hides milestones outside it, and the count says so", async ({
    page,
}) => {
    await page.goto("/timeline-and-cards/");
    const list = page.getByRole("list", { name: "Milestones" });
    await expect(list.getByRole("article")).toHaveCount(4);
    await expect(page.getByRole("status")).toHaveText("Showing 4 of 4 milestones");
    await page.getByLabel("From", { exact: true }).fill("2025-03-01");
    await page.getByLabel("To", { exact: true }).fill("2025-06-30");
    await expect(list.getByRole("article")).toHaveCount(2);
    await expect(page.getByRole("status")).toHaveText("Showing 2 of 4 milestones");
    const beta = page.getByRole("article", { name: "Beta launch" });
    await expect(beta.locator("time")).toHaveAttribute("datetime", "2025-06-15");
    await expect(beta).toContainText("15 June 2025");
    await expect(beta).toContainText("In progress");
    await expect(page.locator("dl[aria-labelledby=summary-heading]")).toContainText(
        "Total milestones4",
    );
});
