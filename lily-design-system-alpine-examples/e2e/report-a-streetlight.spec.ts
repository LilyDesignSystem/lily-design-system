import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

// A resident report, its receipt and a right of reply (tasks.md P54-T4), ported from the SvelteKit reference, as in the React and HTML apps. Invented
// council, people and figures.

async function fill(page: Page) {
    await page.goto("/report-a-streetlight/");
    await expect(page.getByRole("button", { name: "Continue" })).toBeEnabled();
    await page
        .getByLabel("Or describe a landmark near it")
        .fill("the path behind the library, by the third bench");
    await page.getByLabel("What is wrong").selectOption("out");
    await page.getByLabel("Your name (only the council sees it)").fill("Sam Example");
    await page
        .getByLabel("Email for your receipt (only the council sees it)")
        .fill("sam@example.com");
    await page.getByRole("button", { name: "Continue" }).click();
    await expect(page.getByRole("heading", { name: "Check your report" })).toBeFocused();
}

test("a location is required, as an address or a landmark, and the error summary takes focus", async ({
    page,
}) => {
    await page.goto("/report-a-streetlight/");
    await expect(page.getByRole("button", { name: "Continue" })).toBeEnabled();
    await page.getByRole("button", { name: "Continue" }).click();
    const summary = page.getByRole("alert", { name: "There is a problem" });
    await expect(summary).toBeFocused();
    await expect(summary.getByRole("link")).toHaveText([
        "Enter a street address, or describe a landmark near the light",
        "Choose what is wrong with the light",
    ]);
});

test("the previews show what the public sees, without the resident's details, and what the council receives", async ({
    page,
}) => {
    await fill(page);
    const pub = page.locator(".report-public-preview");
    await expect(pub).toContainText("Near: the path behind the library, by the third bench");
    await expect(pub).not.toContainText("Sam Example");
    await expect(pub).not.toContainText("sam@example.com");
    const council = page.locator(".report-council-preview");
    await expect(council).toContainText("Sam Example");
    await expect(council).toContainText("sam@example.com");
});

test("no receipt until the service accepts the report", async ({ page }) => {
    await fill(page);
    await page.getByLabel("The service accepts reports").uncheck();
    await page.getByRole("button", { name: "Send the report" }).click();
    await expect(page.locator("#submit-error")).toBeFocused();
    await expect(page.locator("#submit-error")).toContainText("Nothing has been sent");
    await expect(page.locator(".report-receipt")).toHaveCount(0);
    await page.getByLabel("The service accepts reports").check();
    await page.getByRole("button", { name: "Send the report" }).click();
    await expect(page.getByRole("heading", { name: "Report received" })).toBeFocused();
    const receipt = page.locator(".report-receipt");
    for (const words of [
        "SL-20481",
        "Highways office, Example Council (invented)",
        "within 5 working days",
        "any library desk",
    ])
        await expect(receipt).toContainText(words);
});

test("a failed confirmation email leaves the case open", async ({ page }) => {
    await fill(page);
    await page.getByLabel("Confirmation emails are delivered").uncheck();
    await page.getByRole("button", { name: "Send the report" }).click();
    await expect(page.locator(".report-email")).toHaveText(
        "We could not send the email. Your report is still open; keep your reference.",
    );
    await expect(page.locator(".report-status")).toHaveText("Open");
});

test("a transfer, a repair and the resident's reply are on the timeline; the public view never shows contact details", async ({
    page,
}) => {
    await fill(page);
    await page.getByRole("button", { name: "Send the report" }).click();
    await page.getByRole("button", { name: "The council transfers it" }).click();
    await page.getByRole("button", { name: "The contractor marks it repaired" }).click();
    await expect(page.locator(".report-status")).toHaveText("Marked repaired");
    await page.getByRole("button", { name: "The light is still not working" }).click();
    await expect(page.locator(".report-status")).toHaveText("Open");
    const history = page
        .getByRole("list", { name: "History of case SL-20481" })
        .getByRole("listitem");
    await expect(history).toHaveCount(4);
    await expect(history.nth(1)).toContainText("Transferred from the Highways office");
    await expect(history.nth(3)).toContainText("still not working. Reopened.");
    const caseView = page.locator(".report-case");
    await expect(caseView).not.toContainText("Sam Example");
    await expect(caseView).not.toContainText("sam@example.com");
    await page.getByLabel("Show the case as seen by").selectOption("council");
    await expect(caseView).toContainText("Reported by Sam Example, sam@example.com");
});

test("passes axe, and does not scroll sideways at 320px", async ({ page }) => {
    await fill(page);
    await page.getByRole("button", { name: "Send the report" }).click();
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
