import { test, expect, type Page } from "@playwright/test";

// Session expiry and renewal with TimeoutDialog (tasks.md P58-T2, spec/lessons/dhcw-design-system), on /dialog-flow; ported
// from the SvelteKit reference, as in the React and HTML apps. The
// example's clock is controlled separately from the Blazor transport. A screen-reader listening check is separate (see tasks.md):
// these tests observe the live region's text, not what a screen reader says.

declare global {
    interface Window {
        sessionClock: {
            advance(ms: number): void;
            runFor(ms: number): Promise<void>;
            fireDue(kind: "reply" | "tick"): void;
            pending(): number;
        };
    }
}

// Advancing the whole page clock by a minute triggers SignalR's 30-second
// server timeout. Give only the example module a virtual clock. The browser,
// Blazor, and every other script retain their real timers and Date.
async function installSessionClock(page: Page) {
    await page.addInitScript(() => {
        let now = Date.parse("2026-12-01T10:00:00Z");
        let id = 0;
        const timers = new Map<number, { at: number; repeat: number; fn: () => void }>();
        function add(fn: () => void, ms: number, repeat = 0) {
            timers.set(++id, { at: now + ms, repeat, fn });
            return id;
        }
        function fire(key: number) {
            const timer = timers.get(key)!;
            if (timer.repeat) timer.at += timer.repeat;
            else timers.delete(key);
            timer.fn();
        }
        Object.assign(window, {
            sessionClock: {
                Date: { now: () => now },
                setTimeout: (fn: () => void, ms: number) => add(fn, ms),
                setInterval: (fn: () => void, ms: number) => add(fn, ms, ms),
                clearInterval: (key: number) => timers.delete(key),
                clearTimeout: (key: number) => timers.delete(key),
                advance(ms: number) {
                    now += ms;
                },
                fireDue(kind: "reply" | "tick") {
                    for (const [key, timer] of timers) {
                        const type = timer.repeat ? "tick" : "reply";
                        if (timer.at <= now && type === kind) fire(key);
                    }
                },
                async runFor(ms: number) {
                    const end = now + ms;
                    for (;;) {
                        const next = [...timers].sort((a, b) => a[1].at - b[1].at)[0];
                        if (!next || next[1].at > end) break;
                        now = next[1].at;
                        fire(next[0]);
                        // Let mutation observers read each announcement before the next tick.
                        await Promise.resolve();
                    }
                    now = end;
                },
                pending: () => timers.size,
            },
        });
    });
    await page.route("**/js/session-timeout.js", async (route) => {
        const response = await route.fetch();
        const bindings =
            "const { Date, setTimeout, setInterval, clearTimeout, clearInterval } = window.sessionClock;\n";
        await route.fulfill({ response, body: bindings + (await response.text()) });
    });
}

const runFor = (page: Page, ms: number) =>
    page.evaluate((duration) => window.sessionClock.runFor(duration), ms);

async function open(page: Page, response: "accept" | "refuse" | "late") {
    await installSessionClock(page);
    await page.goto("/dialog-flow");
    await expect(page.locator("[data-session-ready]")).toBeAttached();
    await page.getByLabel("The service will").selectOption(response);
    const notes = page.getByRole("textbox", { name: "Notes", exact: true });
    await notes.fill("Blood pressure 128/82, recheck in a week");
    await notes.focus();
    const dialog = page.getByRole("alertdialog", { name: "You will be signed out soon" });
    await expect(dialog).toBeHidden();
    // Two minutes of session; the warning opens with one minute left.
    await runFor(page, 60_000);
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
    await runFor(page, 15_000);
    await expect(countdown).toHaveText("0:45");
    await expect(live).toHaveText("You will be signed out in 1 minute");
    await runFor(page, 40_000);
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
    await runFor(page, 2_000);
    await expect(dialog).toBeHidden();
    await expect(notes).toBeFocused();
    await expect(notes).toHaveValue("Blood pressure 128/82, recheck in a week");
    await expect(page.locator(".session-timeout-status")).toHaveText(
        /^Your session was extended until \d\d:\d\d$/,
    );
    // A full new session: no warning for another minute.
    await runFor(page, 59_000);
    await expect(dialog).toBeHidden();
});

test("a refusal keeps the warning, says why, and never shows the session as extended", async ({
    page,
}) => {
    const { dialog } = await open(page, "refuse");
    await dialog.getByRole("button", { name: "Stay signed in" }).press("Enter");
    await runFor(page, 2_000);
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
    await runFor(page, 61_000);
    const ended = page.getByRole("alertdialog", { name: "You have been signed out" });
    await expect(ended).toBeVisible();
    await expect(ended).toContainText("Nothing was sent");
    // The answer arrives 90 seconds after the request, half a minute after the session ended.
    await runFor(page, 40_000);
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

test("Escape does not dismiss the warning", async ({ page }) => {
    const { dialog } = await open(page, "accept");
    // Read at once, with no retry: the page's once-a-second clock would otherwise reopen a closed warning before a retrying
    // assertion looked again, hiding a dismissal.
    await page.keyboard.press("Escape");
    expect(await dialog.isVisible()).toBe(true);
    await page.keyboard.press("Escape");
    expect(await dialog.isVisible()).toBe(true);
});

// P65-T11: a reply can arrive after the deadline and before the tick that would say so (a busy or throttled tab). Both
// orders are run here: the page's one-second tick and the service's two-second reply are held and called by hand, and the
// clock is moved past the deadline without calling either. A normal runFor would run the tick first.
for (const order of [
    ["reply", "tick"],
    ["tick", "reply"],
] as const) {
    test(`P65-T11: after the deadline, ${order[0]} then ${order[1]} does not extend the session`, async ({
        page,
    }) => {
        await installSessionClock(page);
        await page.goto("/dialog-flow");
        await expect(page.locator("[data-session-ready]")).toBeAttached();
        await page.getByLabel("The service will").selectOption("accept");
        await runFor(page, 61_000);
        const warning = page.getByRole("alertdialog", { name: "You will be signed out soon" });
        await expect(warning).toBeVisible();
        await warning.getByRole("button", { name: "Stay signed in" }).press("Enter");
        await page.evaluate(() => window.sessionClock.advance(60_000)); // the deadline has passed and nothing has noticed yet
        for (const step of order)
            await page.evaluate((kind) => window.sessionClock.fireDue(kind), step);
        await expect(
            page.getByRole("alertdialog", { name: "You have been signed out" }),
        ).toBeVisible();
        await expect(warning).toHaveCount(0);
        await expect(page.locator(".session-timeout-status")).toHaveText("");
    });
}

test("advancing the session does not disconnect the Blazor circuit", async ({ page }) => {
    const errors: string[] = [];
    page.on("console", (message) => {
        if (/Connection disconnected|Server timeout elapsed/i.test(message.text()))
            errors.push(message.text());
    });
    await open(page, "late");
    await runFor(page, 61_000);
    const ended = page.getByRole("alertdialog", { name: "You have been signed out" });
    await ended.getByRole("button", { name: "Start a new session" }).click();
    await expect(ended).toBeHidden();
    // This action requires a live server round trip, unlike the local countdown.
    await page.getByRole("button", { name: "Delete Account", exact: true }).click();
    await expect(page.getByRole("dialog", { name: "Confirm account deletion" })).toBeVisible();
    expect(errors).toEqual([]);
});

test("leaving the page retires its countdown and pending renewal", async ({ page }) => {
    const { dialog } = await open(page, "late");
    await dialog.getByRole("button", { name: "Stay signed in" }).press("Enter");
    expect(await page.evaluate(() => window.sessionClock.pending())).toBe(2);
    await page.evaluate("Blazor.navigateTo('/')");
    await expect(page.locator("[data-session-ready]")).toHaveCount(0);
    await runFor(page, 1_000);
    expect(await page.evaluate(() => window.sessionClock.pending())).toBe(0);
    await runFor(page, 100_000);
    await page.evaluate("Blazor.navigateTo('/dialog-flow')");
    await expect(page.locator("[data-session-ready]")).toBeAttached();
    expect(await page.evaluate(() => window.sessionClock.pending())).toBe(1);
    await expect(page.getByRole("alertdialog")).toHaveCount(0);
});
