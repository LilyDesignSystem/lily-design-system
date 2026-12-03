import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

// A booking that changes (tasks.md P53-T12), ported from the SvelteKit reference, as in the React and HTML apps. One invented appointment; the clinic's
// time zone is UK time.

test.beforeEach(async ({ page }) => {
    await page.goto("/booking-change/");
    await expect(page.getByRole("button", { name: "Ask to move this appointment" })).toBeEnabled();
});

test("a failed rebooking leaves the appointment as it was, and says so", async ({ page }) => {
    const when = page.locator(".booking-change-when");
    await expect(when).toHaveText("Tuesday 8 December at 10:30, UK time (the clinic's time zone)");
    await page.getByRole("button", { name: "Ask to move this appointment" }).click();
    await page.getByRole("radio", { name: "Thursday 10 December at 09:00" }).check();
    await page.getByRole("button", { name: "Accept this time" }).press("Enter");
    const outcome = page.getByRole("status");
    await expect(outcome).toHaveText(
        "Thursday 10 December at 09:00 was taken before you accepted it. Your appointment has not changed: it is still Tuesday 8 December at 10:30, UK time.",
    );
    await expect(when).toContainText("Tuesday 8 December at 10:30");
    await expect(page.locator(".booking-change-moved-from")).toHaveCount(0);
    await expect(page.locator("main")).not.toContainText(/cancel/i);
});

test("the second alternative moves it, and the original stays visible", async ({ page }) => {
    await page.getByRole("button", { name: "Ask to move this appointment" }).click();
    await page.getByRole("radio", { name: "Thursday 10 December at 09:00" }).check();
    await page.getByRole("button", { name: "Accept this time" }).click();
    await page.getByRole("radio", { name: "Friday 11 December at 14:00" }).check();
    await page.getByRole("button", { name: "Accept this time" }).click();
    await expect(page.getByRole("heading", { name: "Your appointment" })).toBeFocused();
    await expect(page.locator(".booking-change-when")).toContainText(
        "Friday 11 December at 14:00, UK time",
    );
    await expect(page.locator(".booking-change-moved-from")).toContainText(
        "Tuesday 8 December at 10:30",
    );
    // The clerk sees the same event, and every step of its history.
    await page.getByLabel("View as").selectOption("clerk");
    await expect(page.locator(".booking-change-history li")).toHaveText([
        "Booked for Tuesday 8 December at 10:30",
        "Patient asked to move it, with a Welsh interpreter",
        "Move to Thursday 10 December at 09:00 failed: taken first",
        "Moved to Friday 11 December at 14:00",
    ]);
});

test("the interpreter's status is shown apart from the time, pending until the clerk records it", async ({
    page,
}) => {
    const interpreter = page.locator(".booking-change-interpreter");
    await expect(interpreter).toHaveText("Requested, not yet confirmed");
    await expect(page.locator(".booking-change-when")).not.toContainText(/interpreter/i);
    await page.getByLabel("View as").selectOption("clerk");
    await expect(interpreter).toHaveText("Requested, not yet confirmed");
    await page.getByLabel("Interpreter service").selectOption("confirmed");
    await page.getByLabel("View as").selectOption("patient");
    await expect(interpreter).toHaveText("Confirmed");
});

test("a patient view that cannot load offers recovery, and never says the visit was cancelled", async ({
    page,
}) => {
    await page.getByLabel("The patient's view fails to load").check();
    await page.getByLabel("View as").selectOption("clerk");
    await page.getByLabel("View as").selectOption("patient");
    const unavailable = page.getByRole("region", { name: "We could not load your appointment" });
    await expect(unavailable).toContainText("This does not mean anything has changed");
    await expect(page.locator("main")).not.toContainText(/cancel/i);
    await page.getByLabel("The patient's view fails to load").uncheck();
    await unavailable.getByRole("button", { name: "Try again" }).click();
    await expect(page.locator(".booking-change-when")).toContainText("Tuesday 8 December at 10:30");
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
