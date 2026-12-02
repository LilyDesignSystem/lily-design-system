import { test, expect, type Page } from "@playwright/test";

// Session expiry and renewal with TimeoutDialog (tasks.md P58-T2, spec/lessons/dhcw-design-system), on /dialog-flow; ported
// from the SvelteKit reference, as in the React app. The
// page's clock is Playwright's, so every second is chosen here. A screen-reader listening check is separate (see tasks.md):
// these tests observe the live region's text, not what a screen reader says.

const START = new Date("2026-12-01T10:00:00Z");

async function open(page: Page, response: "accept" | "refuse" | "late") {
    await page.clock.install({ time: START });
    await page.goto("/dialog-flow");
    await expect(page.locator("[data-session-ready]")).toBeAttached();
    await page.getByLabel("The service will").selectOption(response);
    const notes = page.getByRole("textbox", { name: "Notes", exact: true });
    await notes.fill("Blood pressure 128/82, recheck in a week");
    await notes.focus();
    const dialog = page.getByRole("alertdialog", { name: "You will be signed out soon" });
    await expect(dialog).toBeHidden();
    // Two minutes of session; the warning opens with one minute left.
    await page.clock.runFor(60_000);
    await expect(dialog).toBeVisible();
    return { dialog, notes };
}

test("the countdown moves every second; the live region speaks only at 60, 30 and 10 seconds", async ({
    page,
}) => {
    const { dialog } = await open(page, "accept");
    const countdown = dialog.locator(".session-timeout-countdown");
    const live = dialog.locator(".session-timeout-announcement");
    await expect(countdown).toHaveText("1:00");
    await expect(live).toHaveText("You will be signed out in 1 minute");
    await live.evaluate((el) => {
        const seen: string[] = [];
        (window as unknown as { seen: string[] }).seen = seen;
        new MutationObserver(() => {
            const text = el.textContent?.trim() ?? "";
            if (seen[seen.length - 1] !== text) seen.push(text);
        }).observe(el, { childList: true, characterData: true, subtree: true });
    });
    await page.clock.runFor(15_000);
    await expect(countdown).toHaveText("0:45");
    await expect(live).toHaveText("You will be signed out in 1 minute");
    await page.clock.runFor(40_000);
    await expect(countdown).toHaveText("0:05");
    expect(await page.evaluate(() => (window as unknown as { seen: string[] }).seen)).toEqual([
        "You will be signed out in 30 seconds",
        "You will be signed out in 10 seconds",
    ]);
});

test("a successful renewal closes the warning, returns focus to the notes and keeps them", async ({
    page,
}) => {
    const { dialog, notes } = await open(page, "accept");
    const stay = dialog.getByRole("button", { name: "Stay signed in" });
    await stay.press("Enter");
    // Pending: the warning stays, the button says so, and the session is not yet shown as extended.
    await expect(
        dialog.getByRole("button", { name: "Asking to extend your session…" }),
    ).toBeDisabled();
    await expect(page.locator(".session-timeout-status")).toHaveText("");
    await page.clock.runFor(2_000);
    await expect(dialog).toBeHidden();
    await expect(notes).toBeFocused();
    await expect(notes).toHaveValue("Blood pressure 128/82, recheck in a week");
    await expect(page.locator(".session-timeout-status")).toHaveText(
        /^Your session was extended until \d\d:\d\d$/,
    );
    // A full new session: no warning for another minute.
    await page.clock.runFor(59_000);
    await expect(dialog).toBeHidden();
});

test("a refusal keeps the warning, says why, and never shows the session as extended", async ({
    page,
}) => {
    const { dialog } = await open(page, "refuse");
    await dialog.getByRole("button", { name: "Stay signed in" }).press("Enter");
    await page.clock.runFor(2_000);
    await expect(dialog).toBeVisible();
    await expect(dialog.locator(".session-timeout-refused")).toContainText("could not be extended");
    await expect(dialog.locator(".session-timeout-announcement")).toContainText(
        "could not be extended",
    );
    await expect(page.locator(".session-timeout-status")).toHaveText("");
    await expect(dialog.getByRole("button", { name: "Stay signed in" })).toBeEnabled();
});

test("expiry while a renewal is pending signs out, and the late answer changes nothing", async ({
    page,
}) => {
    const { dialog } = await open(page, "late");
    await dialog.getByRole("button", { name: "Stay signed in" }).press("Enter");
    await page.clock.runFor(61_000);
    const ended = page.getByRole("alertdialog", { name: "You have been signed out" });
    await expect(ended).toBeVisible();
    await expect(ended).toContainText("Nothing was sent");
    // The answer arrives 90 seconds after the request, half a minute after the session ended.
    await page.clock.runFor(40_000);
    await expect(ended).toBeVisible();
    await expect(page.locator(".session-timeout-status")).toHaveText("");
    await expect(
        page.getByRole("alertdialog", { name: "You will be signed out soon" }),
    ).toHaveCount(0);
});

test("Sign out ends the session at once", async ({ page }) => {
    const { dialog } = await open(page, "accept");
    await dialog.getByRole("button", { name: "Sign out" }).press("Enter");
    await expect(page.getByRole("alertdialog", { name: "You have been signed out" })).toBeVisible();
});

// Angular's TimeoutDialog has no cancel event to bind, so the page stops Escape itself while the warning is open: as in the other
// apps, the warning ends only by a choice or the clock.
test("Escape does not dismiss the warning", async ({ page }) => {
    const { dialog } = await open(page, "accept");
    await page.keyboard.press("Escape");
    await page.keyboard.press("Escape");
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole("button", { name: "Stay signed in" })).toBeEnabled();
});
