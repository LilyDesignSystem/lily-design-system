import { test, expect, type Page } from "@playwright/test";
import { exposedText, spoken } from "./exposed-text";

// The space before ScreenReaderSpan (tasks.md P96-T37, correcting P93-T5). A control that ends in visually hidden text,
// such as "Change" + hidden "address", keeps its two words apart in the accessible name whatever the space, but a plain
// space before or inside the hidden span is lost from the text Chromium exposes, which Orca reads: "Changeaddress". The
// pages put a no-break space first inside the span. These tests read the exposed text, not only the name; they fail
// with the no-break space replaced by a plain one, before the span or inside it.

test.skip(({ browserName }) => browserName !== "chromium", "reads Chromium's accessibility tree");

async function expectSpoken(page: Page, role: "link" | "button", names: string[]) {
    for (const name of names) {
        const control = page.getByRole(role, { name, exact: true });
        await expect(control).toHaveCount(1);
        await expect(control).toHaveAccessibleName(name);
        expect(spoken(await exposedText(page, control))).toBe(name);
    }
}

test("change summary: the change and review links keep the space before the hidden name", async ({
    page,
}) => {
    await page.goto("/change-summary");
    await page.waitForLoadState("networkidle");
    await expectSpoken(page, "link", ["Change address", "Change role", "Review Dental services"]);
});

test("device pairing: each revoke button keeps the space before the hidden device name", async ({
    page,
}) => {
    await page.goto("/device-pairing");
    await page.waitForLoadState("networkidle");
    await expectSpoken(page, "button", ["Revoke Pixel 8", "Revoke Kitchen tablet"]);
});

test("lists and loading: the item actions keep the space before the hidden item name", async ({
    page,
}) => {
    await page.goto("/lists-and-loading");
    await page.waitForLoadState("networkidle");
    await expectSpoken(page, "button", ["Edit Dental services", "Move Dental services"]);
});

test("book an appointment: every change link keeps the space before the hidden answer", async ({
    page,
}) => {
    await page.goto("/book-an-appointment");
    await page.waitForLoadState("networkidle");
    await page.getByRole("button", { name: "Start now" }).click();
    await page.getByLabel("Routine check-up").check();
    await page.getByRole("button", { name: "Continue" }).click();
    await page
        .locator("#appointment-date")
        .fill(new Date(Date.now() + 30 * 864e5).toISOString().slice(0, 10));
    await page.locator("#appointment-time").selectOption("morning");
    await page.getByRole("button", { name: "Continue" }).click();
    await page.locator("#full-name").fill("Sam Example");
    await page.locator("#email").fill("sam@example.com");
    await page.getByRole("button", { name: "Continue" }).click();
    await expect(page.getByRole("heading", { level: 2, name: "Check your answers" })).toBeFocused();
    await expectSpoken(page, "link", [
        "Change reason",
        "Change date",
        "Change time of day",
        "Change full name",
        "Change email address",
        "Change phone number",
        "Change interpreter or additional support",
    ]);
});
