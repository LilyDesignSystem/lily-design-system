import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

// Registration beyond a known national identity, and delegated access (tasks.md P53-T5), ported from the SvelteKit
// reference, as in the React and HTML apps. Invented register.

test.beforeEach(async ({ page }) => {
    await page.goto("/registration/");
    await expect(page.getByRole("button", { name: "Search the register" })).toBeEnabled();
});

test("a registrar finds a one-name patient by year of birth, with no invented surname, day or number", async ({
    page,
}) => {
    await page.getByLabel("Any name").fill("Amara");
    await page.getByLabel("Year of birth").fill("1987");
    await page.getByRole("button", { name: "Search the register" }).click();
    await expect(page.getByRole("heading", { name: "2 records match" })).toBeFocused();
    const record = page.locator('[data-key="p1"]');
    await expect(record.getByRole("heading", { level: 3 })).toHaveText("Amara (one name)");
    await expect(record).toContainText(/Born\s*1987 \(year only\)/);
    await expect(record).toContainText("Provisional: not yet confirmed");
    await expect(record).toContainText(/National number\s*None held/);
    await expect(record).toContainText(
        "RH-004213, issued by Riverside Hospital (invented). Issued here at registration.",
    );
    // Nothing is made up to fill the gaps.
    await expect(record).not.toContainText(/Unknown|UNKNOWN|01\/01|1 January|Doe/);
    // The record that may be the same person is kept, for review.
    await expect(page.locator('[data-key="p2"]')).toContainText("June 1987 (day not known)");
    await expect(page.locator(".registration-duplicate")).toHaveCount(2);
});

test("switching to a dependent's record changes the heading and the confirmation", async ({
    page,
}) => {
    const section = page.locator(".registration-delegated");
    await expect(section.getByRole("heading", { level: 3 })).toHaveText("Your records");
    await page.getByLabel("Acting for", { exact: true }).selectOption("child");
    await expect(section.getByRole("heading", { level: 3 })).toHaveText(
        "Records for Ama Example (you are acting for them)",
    );
    // The section is named by its heading, so its name follows the person.
    await expect(
        page.getByRole("region", { name: "Records for Ama Example (you are acting for them)" }),
    ).toHaveClass("registration-delegated");
    await section.getByRole("button", { name: "Share Ama Example's immunization record" }).click();
    await expect(section.getByRole("status")).toHaveText(
        "Shared Ama Example's immunization record with the school nurse (invented), for school entry, from 1 December 2026 to 31 January 2027.",
    );
    await page.getByLabel("Acting for", { exact: true }).selectOption("self");
    await expect(
        section.getByRole("button", { name: "Share your immunization record" }),
    ).toBeVisible();
    await expect(section.getByRole("status")).toHaveText("");
});

test("a permission names who acts, whose records, the recipient, the scope, the purpose and the dates; past access is apart", async ({
    page,
}) => {
    await page.getByLabel("Acting for", { exact: true }).selectOption("child");
    const permission = page.locator(".registration-permission");
    for (const [term, value] of [
        ["Who acts", "Kofi Example"],
        ["Whose records", "Ama Example's"],
        ["Recipient", "School nurse"],
        ["Scope", "Immunization record only"],
        ["Purpose", "School entry"],
        ["Dates", "1 December 2026 to 31 January 2027"],
    ])
        await expect(
            permission.locator("div", { has: page.locator("dt", { hasText: term }) }).locator("dd"),
        ).toContainText(value);
    await expect(page.locator(".registration-past")).toContainText(
        "under an earlier permission that has ended",
    );
    await expect(page.locator(".registration-future")).toContainText("until 31 January 2027");
});

test("passes axe, and does not scroll sideways at 320px", async ({ page }) => {
    await page.getByLabel("Any name").fill("Amara");
    await page.getByRole("button", { name: "Search the register" }).click();
    const { violations } = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
        .analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target[0]).join(", ")}`)).toEqual(
        [],
    );
    await page.setViewportSize({ width: 320, height: 900 });
    expect(
        await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
    ).toBeLessThanOrEqual(0);
});
