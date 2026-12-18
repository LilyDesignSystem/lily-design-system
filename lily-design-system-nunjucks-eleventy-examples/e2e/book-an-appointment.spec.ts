import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

// Plan P6-T3: the "book an appointment" flagship composed-page pattern,
// ported from the canonical SvelteKit reference
// (lily-design-system-svelte-sveltekit-examples/e2e/book-an-appointment.spec.ts)
// to this app's static-site route shape and vanilla progressive-enhancement
// JS. Full write-up: docs/patterns/book-an-appointment.md.
//
// This spec walks the entire flow end to end -- happy path, per-step
// validation, the "Change" links back from check-your-answers, and the
// "book another appointment" reset -- then scans every distinct state
// with axe. The generic composed-page sweeps in accessibility.spec.ts
// and responsive.spec.ts only ever see the flow's start screen; this
// file is what actually proves the later steps are clean.

const wcagTags = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

// base.njk injects the managed theme <link> from a pre-paint <script>, so
// the stylesheet finishes loading asynchronously, after `page.goto()`
// resolves. Scanning (or measuring) before it applies is a false failure
// unrelated to page content -- wait for the managed link's sheet to have
// rules before running axe. See e2e/accessibility.spec.ts for the full
// rationale.
async function waitForTheme(page: import("@playwright/test").Page) {
    await page.waitForFunction(() => {
        const link = document.querySelector(
            "link[data-lily-theme-picker]",
        ) as HTMLLinkElement | null;
        if (!link) return false;
        try {
            return !!(link.sheet && link.sheet.cssRules && link.sheet.cssRules.length > 0);
        } catch {
            return true;
        }
    });
    await page.evaluate(
        () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))),
    );
}

async function expectNoViolations(page: import("@playwright/test").Page, label: string) {
    await waitForTheme(page);
    const results = await new AxeBuilder({ page }).withTags(wcagTags).analyze();
    if (results.violations.length > 0) {
        const summary = results.violations
            .map((v) => `  - ${v.id} (${v.impact}): ${v.help} [${v.nodes.length} node(s)]`)
            .join("\n");
        throw new Error(
            `axe found ${results.violations.length} WCAG violations on ${label}:\n${summary}`,
        );
    }
}

// A date a month ahead of the clock the page validates against (P65-T13): a written-out date would expire.
const APPOINTMENT_DATE = new Date(Date.now() + 30 * 864e5).toISOString().slice(0, 10);

test.describe("book an appointment: happy path", () => {
    test("reason -> date and time -> your details -> check answers -> confirmation", async ({
        page,
    }) => {
        await page.goto("/book-an-appointment/");
        await expect(
            page.getByRole("heading", { level: 1, name: "Book an Appointment" }),
        ).toBeVisible();
        await expectNoViolations(page, "before you start");

        await page.getByRole("button", { name: "Start now" }).click();
        await expect(
            page.getByRole("heading", { level: 2, name: "Reason for your appointment" }),
        ).toBeFocused();
        await expectNoViolations(page, "step 1: reason (empty)");

        await page.getByLabel("Routine check-up").check();
        await page.getByRole("button", { name: "Continue" }).click();

        await expect(
            page.getByRole("heading", { level: 2, name: "Choose a date and time" }),
        ).toBeFocused();
        await expectNoViolations(page, "step 2: date and time (empty)");

        await page.locator("#appointment-date").fill(APPOINTMENT_DATE);
        await page.locator("#appointment-time").selectOption("morning");
        await page.getByRole("button", { name: "Continue" }).click();

        await expect(page.getByRole("heading", { level: 2, name: "Your details" })).toBeFocused();
        await expectNoViolations(page, "step 3: your details (empty)");

        await page.locator("#full-name").fill("Ada Lovelace");
        await page.locator("#email").fill("ada@example.com");
        await page.getByRole("button", { name: "Continue" }).click();

        await expect(
            page.getByRole("heading", { level: 2, name: "Check your answers" }),
        ).toBeFocused();
        const summary = page.locator(".summary-list");
        await expect(summary).toContainText("Routine check-up");
        await expect(summary).toContainText(APPOINTMENT_DATE);
        await expect(summary).toContainText("Ada Lovelace");
        await expect(summary).toContainText("ada@example.com");
        await expect(summary).toContainText("Not provided"); // optional phone number
        await expectNoViolations(page, "step 4: check your answers");

        await page.getByLabel("I confirm the information above is correct").check();
        await page.getByRole("button", { name: "Confirm and book" }).click();

        await expect(
            page.getByRole("heading", { level: 2, name: "Booking confirmed" }),
        ).toBeFocused();
        await expect(page.getByText(/APT-\d{6}/)).toBeVisible();
        await expectNoViolations(page, "step 5: confirmation");
    });
});

test("the progress list says which step is current and which are completed, not by colour alone (P96-T70)", async ({
    page,
}) => {
    await page.goto("/book-an-appointment/");
    await page.getByRole("button", { name: "Start now" }).click();
    const progress = page.getByRole("list", { name: "Booking progress" });
    const current = progress.locator('[aria-current="step"]');
    await expect(current).toHaveText("Reason");
    await expect(progress.getByText("(completed)")).toHaveCount(0);

    await page.getByLabel("Routine check-up").check();
    await page.getByRole("button", { name: "Continue" }).click();
    await expect(current).toHaveCount(1);
    await expect(current).toHaveText("Date and time");
    const items = progress.getByRole("listitem");
    await expect(items.nth(0)).toHaveText(/^Reason\s\(completed\)$/);
    await expect(items.nth(2)).toHaveText("Your details");

    // Going back takes the word away again.
    await page.getByRole("button", { name: "Back", exact: true }).click();
    await expect(current).toHaveText("Reason");
    await expect(progress.getByText("(completed)")).toHaveCount(0);
});

test.describe("book an appointment: per-step validation", () => {
    test("reason step blocks continuing with nothing selected", async ({ page }) => {
        await page.goto("/book-an-appointment/");
        await page.getByRole("button", { name: "Start now" }).click();
        await page.getByRole("button", { name: "Continue" }).click();

        const summary = page.locator("#booking-error-summary");
        await expect(summary).toBeVisible();
        await expect(summary).toBeFocused();
        await expect(summary).toContainText("Select a reason for your appointment");
        await expectNoViolations(page, "step 1: reason (error state)");
    });

    test('reason step requires detail when "something else" is selected', async ({ page }) => {
        await page.goto("/book-an-appointment/");
        await page.getByRole("button", { name: "Start now" }).click();
        await page.getByLabel("Something else").check();
        await page.getByRole("button", { name: "Continue" }).click();

        await expect(page.locator("#booking-error-summary")).toContainText(
            "Enter details about your appointment",
        );
    });

    test("reason step with the conditional textarea open is axe-clean", async ({ page }) => {
        await page.goto("/book-an-appointment/");
        await page.getByRole("button", { name: "Start now" }).click();
        await page.getByLabel("Something else").check();
        await expect(page.locator("#reason-other-detail")).toBeVisible();
        await expectNoViolations(page, 'step 1: reason ("something else" textarea open)');
    });

    test("date and time step rejects a past date", async ({ page }) => {
        await page.goto("/book-an-appointment/");
        await page.getByRole("button", { name: "Start now" }).click();
        await page.getByLabel("Routine check-up").check();
        await page.getByRole("button", { name: "Continue" }).click();

        await page.locator("#appointment-date").fill("2020-01-01");
        await page.locator("#appointment-time").selectOption("morning");
        await page.getByRole("button", { name: "Continue" }).click();

        await expect(page.locator("#booking-error-summary")).toContainText(
            "Enter a date that is today or in the future",
        );
    });

    test("your details step rejects a malformed email address", async ({ page }) => {
        await page.goto("/book-an-appointment/");
        await page.getByRole("button", { name: "Start now" }).click();
        await page.getByLabel("Routine check-up").check();
        await page.getByRole("button", { name: "Continue" }).click();
        await page.locator("#appointment-date").fill(APPOINTMENT_DATE);
        await page.locator("#appointment-time").selectOption("morning");
        await page.getByRole("button", { name: "Continue" }).click();

        await page.locator("#full-name").fill("Ada Lovelace");
        await page.locator("#email").fill("not-an-email");
        await page.getByRole("button", { name: "Continue" }).click();

        await expect(page.locator("#booking-error-summary")).toContainText(
            "Enter an email address in the correct format",
        );
    });

    test("check answers step requires the confirmation checkbox", async ({ page }) => {
        await page.goto("/book-an-appointment/");
        await page.getByRole("button", { name: "Start now" }).click();
        await page.getByLabel("Routine check-up").check();
        await page.getByRole("button", { name: "Continue" }).click();
        await page.locator("#appointment-date").fill(APPOINTMENT_DATE);
        await page.locator("#appointment-time").selectOption("morning");
        await page.getByRole("button", { name: "Continue" }).click();
        await page.locator("#full-name").fill("Ada Lovelace");
        await page.locator("#email").fill("ada@example.com");
        await page.getByRole("button", { name: "Continue" }).click();

        await page.getByRole("button", { name: "Confirm and book" }).click();
        await expect(page.locator("#booking-error-summary")).toContainText(
            "Confirm that the information above is correct",
        );
    });
});

test.describe("book an appointment: navigation", () => {
    test("Back buttons return to the previous step without losing answers", async ({ page }) => {
        await page.goto("/book-an-appointment/");
        await page.getByRole("button", { name: "Start now" }).click();
        await page.getByLabel("Routine check-up").check();
        await page.getByRole("button", { name: "Continue" }).click();

        await page.getByRole("button", { name: "Back" }).click();
        await expect(
            page.getByRole("heading", { level: 2, name: "Reason for your appointment" }),
        ).toBeVisible();
        await expect(page.getByLabel("Routine check-up")).toBeChecked();
    });

    test('a "Change" link on check-your-answers jumps back to the right step', async ({ page }) => {
        await page.goto("/book-an-appointment/");
        await page.getByRole("button", { name: "Start now" }).click();
        await page.getByLabel("Routine check-up").check();
        await page.getByRole("button", { name: "Continue" }).click();
        await page.locator("#appointment-date").fill(APPOINTMENT_DATE);
        await page.locator("#appointment-time").selectOption("morning");
        await page.getByRole("button", { name: "Continue" }).click();
        await page.locator("#full-name").fill("Ada Lovelace");
        await page.locator("#email").fill("ada@example.com");
        await page.getByRole("button", { name: "Continue" }).click();

        await page.getByRole("link", { name: /Change.*full name/i }).click();
        await expect(page.getByRole("heading", { level: 2, name: "Your details" })).toBeVisible();
        await expect(page.locator("#full-name")).toHaveValue("Ada Lovelace");
    });

    test('"Book another appointment" resets the whole flow', async ({ page }) => {
        await page.goto("/book-an-appointment/");
        await page.getByRole("button", { name: "Start now" }).click();
        await page.getByLabel("Routine check-up").check();
        await page.getByRole("button", { name: "Continue" }).click();
        await page.locator("#appointment-date").fill(APPOINTMENT_DATE);
        await page.locator("#appointment-time").selectOption("morning");
        await page.getByRole("button", { name: "Continue" }).click();
        await page.locator("#full-name").fill("Ada Lovelace");
        await page.locator("#email").fill("ada@example.com");
        await page.getByRole("button", { name: "Continue" }).click();
        await page.getByLabel("I confirm the information above is correct").check();
        await page.getByRole("button", { name: "Confirm and book" }).click();

        await page.getByRole("button", { name: "Book another appointment" }).click();
        await expect(
            page.getByRole("heading", { level: 2, name: "Before you start" }),
        ).toBeVisible();

        await page.getByRole("button", { name: "Start now" }).click();
        await expect(page.getByLabel("Routine check-up")).not.toBeChecked();
    });
});

test.describe("book an appointment: prototype notice and starting again (P57-T1)", () => {
    async function toReview(page: import("@playwright/test").Page) {
        await page.goto("/book-an-appointment/");
        await page.getByRole("button", { name: "Start now" }).click();
        await page.getByLabel("Routine check-up").check();
        await page.getByRole("button", { name: "Continue" }).click();
        await page.locator("#appointment-date").fill(APPOINTMENT_DATE);
        await page.locator("#appointment-time").selectOption("morning");
        await page.getByRole("button", { name: "Continue" }).click();
        await page.locator("#full-name").fill("Sam Example");
        await page.locator("#email").fill("sam@example.com");
        await page.getByRole("button", { name: "Continue" }).click();
        await expect(
            page.getByRole("heading", { level: 2, name: "Check your answers" }),
        ).toBeFocused();
    }

    test("the notice asks for made-up details at every step", async ({ page }) => {
        await page.goto("/book-an-appointment/");
        const notice = page.getByRole("region", { name: "Prototype notice" });
        await expect(notice).toContainText("Use made-up details only");
        // Nothing to clear before the booking starts.
        await expect(notice.getByRole("button", { name: "Start again" })).toHaveCount(0);
        await page.getByRole("button", { name: "Start now" }).click();
        await expect(notice).toContainText("Use made-up details only");
        await expect(notice.getByRole("button", { name: "Start again" })).toBeVisible();
    });

    test("Keep my answers returns to the same step, values and focus; confirming clears everything", async ({
        page,
    }) => {
        await toReview(page);
        // An error on the review step, so we can see it cleared later.
        await page.getByRole("button", { name: "Confirm and book" }).click();
        await expect(page.locator("#booking-error-summary")).toBeFocused();
        await page.getByLabel("I confirm the information above is correct").check();

        const startAgain = page
            .getByRole("region", { name: "Prototype notice" })
            .getByRole("button", { name: "Start again" });
        await startAgain.focus();
        await page.keyboard.press("Enter");
        const question = page.getByRole("alertdialog", { name: "Start again?" });
        await expect(question).toBeVisible();
        await expect(question).toContainText("Nothing has been sent");
        await question.getByRole("button", { name: "Keep my answers" }).press("Enter");
        await expect(question).toBeHidden();
        await expect(startAgain).toBeFocused();
        await expect(
            page.getByRole("heading", { level: 2, name: "Check your answers" }),
        ).toBeVisible();
        await expect(page.locator(".summary-list")).toContainText("Sam Example");
        await expect(page.getByLabel("I confirm the information above is correct")).toBeChecked();

        await startAgain.press("Enter");
        await question
            .getByRole("button", { name: "Clear my answers and start again" })
            .press("Enter");
        await expect(question).toBeHidden();
        await expect(
            page.getByRole("heading", { level: 2, name: "Before you start" }),
        ).toBeFocused();
        // The error summary is a static, hidden element on this page.
        await expect(page.locator("#booking-error-summary")).toBeHidden();
        await expect(page.getByText(/APT-\d{6}/)).toHaveCount(0);
        // The answers are gone: the reason is unselected, the details are empty, and consent must be given again.
        await page.getByRole("button", { name: "Start now" }).click();
        await expect(page.getByLabel("Routine check-up")).not.toBeChecked();
        await page.getByLabel("Routine check-up").check();
        await page.getByRole("button", { name: "Continue" }).click();
        await page.locator("#appointment-date").fill(APPOINTMENT_DATE);
        await page.locator("#appointment-time").selectOption("morning");
        await page.getByRole("button", { name: "Continue" }).click();
        await expect(page.locator("#full-name")).toHaveValue("");
        await expect(page.locator("#email")).toHaveValue("");
        await page.locator("#full-name").fill("Sam Example");
        await page.locator("#email").fill("sam@example.com");
        await page.getByRole("button", { name: "Continue" }).click();
        await expect(
            page.getByLabel("I confirm the information above is correct"),
        ).not.toBeChecked();
        await expectNoViolations(page, "check your answers after starting again");
    });
});

// P65-T12: "today" is the date where the person is. At each instant below the date in UTC is a different one.
for (const [zone, instant, yesterday, today, tomorrow] of [
    ["Pacific/Auckland", "2027-03-10T11:30:00Z", "2027-03-10", "2027-03-11", "2027-03-12"],
    ["America/Los_Angeles", "2027-03-11T01:30:00Z", "2027-03-09", "2027-03-10", "2027-03-11"],
]) {
    test.describe(`P65-T12: booking around midnight in ${zone}`, () => {
        test.use({ timezoneId: zone });
        for (const [day, date, accepted] of [
            ["yesterday", yesterday, false],
            ["today", today, true],
            ["tomorrow", tomorrow, true],
        ] as const) {
            test(`${day} is ${accepted ? "accepted" : "refused"}`, async ({ page }) => {
                await page.clock.setFixedTime(new Date(instant));
                await page.goto("/book-an-appointment/");
                await page.getByRole("button", { name: "Start now" }).click();
                await page.getByLabel("Routine check-up").check();
                await page.getByRole("button", { name: "Continue" }).click();
                const preferred = page.locator("#appointment-date");
                await expect(preferred).toHaveAttribute("min", today);
                await preferred.fill(date);
                await page.locator("#appointment-time").selectOption("morning");
                await page.getByRole("button", { name: "Continue" }).click();
                if (accepted)
                    await expect(
                        page.getByRole("heading", { level: 2, name: "Your details" }),
                    ).toBeVisible();
                else
                    await expect(page.locator("main")).toContainText(
                        "Enter a date that is today or in the future",
                    );
            });
        }
    });
}
