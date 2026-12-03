import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

// Public participation and election information (tasks.md P54-T6), ported from the SvelteKit reference, as in the React and HTML apps. An invented
// authority and election.

test.beforeEach(async ({ page }) => {
    await page.goto("/election-information/");
    await expect(page.getByRole("button", { name: "Use my location" })).toBeEnabled();
});

test("with location denied, the page says so and the typed search still finds a polling place", async ({
    page,
    context,
}) => {
    await context.clearPermissions();
    await page.getByRole("button", { name: "Use my location" }).click();
    await expect(page.locator(".election-location-message")).toHaveText(
        /Your location was not shared|cannot share your location/,
        { timeout: 10_000 },
    );
    await page.getByLabel("Town or area").fill("riverside");
    await page.getByRole("button", { name: "Find" }).click();
    const sites = page.locator(".election-sites li");
    await expect(sites).toHaveCount(1);
    await expect(sites).toContainText(
        "Riverside Library (invented), Riverside. Open 07:00 to 22:00. Help in English, Welsh, Polish.",
    );
    await expect(sites).toContainText("Step-free");
});

test("with location shared, the nearest polling place is shown", async ({
    page,
    context,
    browserName,
}) => {
    test.skip(
        browserName === "webkit",
        "WebKit's geolocation permission is not grantable in Playwright on every platform",
    );
    await context.grantPermissions(["geolocation"]);
    await context.setGeolocation({ latitude: 51.521, longitude: -3.219 });
    await page.getByRole("button", { name: "Use my location" }).click();
    await expect(page.locator(".election-sites li")).toContainText("Hillfoot Community Hall");
});

test("the practice ballot says it is practice to the end, and that nothing was recorded", async ({
    page,
}) => {
    const practice = page.getByRole("region", { name: "Practice ballot: not a real vote" });
    await expect(practice.getByRole("group", { name: "Practice only: choose one" })).toBeVisible();
    await practice.getByLabel("Pear (practice)").check();
    await practice.getByRole("button", { name: "Cast practice vote" }).click();
    await expect(practice.locator(".election-practice-done")).toHaveText(
        "Practice finished: you chose Pear. This was practice. Nothing was recorded or sent, and you have not voted.",
    );
    await expect(practice.getByRole("heading")).toHaveText("Practice ballot: not a real vote");
});

test("a partial count names no winner; the declared result does, with its publication state", async ({
    page,
}) => {
    const results = page.getByRole("region", { name: "Riverside ward (invented)" });
    await expect(results.locator(".election-publication")).toHaveText(
        "Provisional: 12 of 30 counting areas reported. Not a result; no winner yet.",
    );
    await expect(results).not.toContainText(/elected|winner:|wins|won/i);
    await expect(results.locator(".election-winner")).toHaveCount(0);
    await results.getByRole("button", { name: "Simulate the declaration" }).click();
    await expect(results.locator(".election-publication")).toHaveText(
        "Declared by the returning officer (invented). This is the official result.",
    );
    await expect(
        results.getByRole("row", { name: /B Candidate \(invented\), elected/ }),
    ).toBeVisible();
    await expect(results.locator(".election-winner")).toHaveCount(1);
});

test("a proposal is followed to delivery, and a decline gives its reason", async ({ page }) => {
    await expect(
        page.getByRole("region", { name: "Benches along the river path (invented)" }),
    ).toContainText("Delivered: six benches installed");
    await expect(
        page.getByRole("region", { name: "Close Mill Lane to cars on Sundays (invented)" }),
    ).toContainText("Decision: declined. The lane is the only route to the care home");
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
