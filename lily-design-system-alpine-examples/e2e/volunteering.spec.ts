import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

// Volunteer assignments and NGO casework (tasks.md P54-T7), ported from the SvelteKit reference, as in the React and HTML apps. Invented organisation and
// people.

test.beforeEach(async ({ page }) => {
    await page.goto("/volunteering/");
    await expect(page.getByRole("button", { name: "Refresh the list" }).first()).toBeEnabled();
});

const panel = (page: import("@playwright/test").Page, who: string) =>
    page.locator(`[data-who="${who}"]`);
const lastPlace = /^Apply\W+Food bank packing, Saturday 6 December/;

test("two applicants for the last place: one is confirmed, the other sees the waiting list and a real alternative", async ({
    page,
}) => {
    const a = panel(page, "Applicant A");
    const b = panel(page, "Applicant B");
    // Both lists say one place is left.
    await expect(a).toContainText("Saturday 6 December, 10:00 to 13:00: 1 place left");
    await expect(b).toContainText("Saturday 6 December, 10:00 to 13:00: 1 place left");
    await a.getByRole("button", { name: lastPlace }).click();
    await expect(a.locator(".volunteer-outcome")).toHaveAttribute("data-state", "confirmed");
    await expect(a.locator(".volunteer-outcome")).toContainText(
        "Confirmed. Confirmed: Food bank packing, Saturday 6 December",
    );
    // B's list is out of date; the server decides.
    await b.getByRole("button", { name: lastPlace }).click();
    const outcome = b.locator(".volunteer-outcome");
    await expect(outcome).toHaveAttribute("data-state", "waiting");
    await expect(outcome).toContainText("On the waiting list.");
    await expect(outcome).toContainText("was taken just before you");
    await expect(outcome).toContainText("waiting list, number 1");
    await expect(outcome.locator(".volunteer-alternative")).toHaveText(
        "Places are still open on Saturday 13 December, 10:00 to 13:00: 4 left.",
    );
    await expect(outcome).not.toContainText("Confirmed");
    // Refreshing shows the truth.
    await b.getByRole("button", { name: "Refresh the list" }).click();
    await expect(b).toContainText("Saturday 6 December, 10:00 to 13:00: 0 places left");
});

test("open-ended work has no shift, and applying is its own state", async ({ page }) => {
    const a = panel(page, "Applicant A");
    await expect(a).toContainText("Reading buddy at the library, open-ended, no shift");
    await a.getByRole("button", { name: /^Apply\W+Reading buddy/ }).click();
    await expect(a.locator(".volunteer-outcome")).toHaveAttribute("data-state", "applied");
    await expect(a.locator(".volunteer-outcome")).toContainText(
        "Applied. Applied for Reading buddy at the library",
    );
});

test("the public preview of a listing never shows the contact's details", async ({ page }) => {
    const listing = page.getByRole("region", { name: "Help at a winter coat swap" });
    await expect(listing.locator(".volunteer-checker")).toContainText("07700 900123");
    const preview = listing.locator(".volunteer-public-preview");
    await expect(preview).toContainText("Help at a winter coat swap");
    await expect(preview).not.toContainText("07700 900123");
    await expect(preview).not.toContainText("Pat Example");
    await listing.getByRole("button", { name: "Checked: publish it" }).click();
    const published = page.locator(".volunteer-published");
    await expect(published).toContainText("Help at a winter coat swap");
    await expect(published).not.toContainText("07700 900123");
    await expect(published).not.toContainText("Pat Example");
});

test("passes axe, and does not scroll sideways at 320px", async ({ page }) => {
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
