import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { DEMO_PATIENTS } from "../src/lib/demo-patients.ts";

// The clinic example pages from the OpenEMR review (tasks.md P30-T2, P30-T3, P30-T4): each passes axe at WCAG 2.2 AA and keeps
// its own safety rule.

const WCAG = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

for (const path of ["/flow-board", "/find-patient", "/review-of-systems", "/results-inbox"]) {
    test(`${path} passes axe`, async ({ page }) => {
        await page.goto(path);
        await expect(page.locator("main")).toBeVisible();
        const { violations } = await new AxeBuilder({ page }).withTags(WCAG).analyze();
        expect(
            violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target[0]).join(", ")}`),
        ).toEqual([]);
    });
}

test.describe("flow board", () => {
    test("statuses, priority and an overdue wait are words, and nothing animates", async ({
        page,
    }) => {
        await page.goto("/flow-board");
        const table = page.getByRole("table", { name: "Today's appointments" });
        await expect(table).toContainText("Arrived, waiting");
        await expect(table).toContainText("Urgent");
        const overdue = page.locator("tr[data-overdue]");
        await expect(overdue).toHaveCount(1);
        await expect(overdue).toContainText("Waiting over 20 minutes");
        await expect(page.locator("time.duration-view").first()).toHaveAttribute(
            "datetime",
            /^PT\d+M$/,
        );
        const animations = await page.evaluate(() => document.getAnimations().length);
        expect(animations).toBe(0);
    });

    test("the board changes only on Refresh, says so once, and focus stays on the button", async ({
        page,
    }) => {
        await page.goto("/flow-board");
        const before = await page.locator("tbody").textContent();
        await page.waitForTimeout(1500);
        expect(await page.locator("tbody").textContent()).toBe(before);
        const refresh = page.getByRole("button", { name: "Refresh" });
        await refresh.focus();
        await page.keyboard.press("Enter");
        await expect(page.getByRole("status")).toContainText("Updated:");
        await expect(refresh).toBeFocused();
        expect(await page.locator("tbody").textContent()).not.toBe(before);
    });
});

test.describe("find a patient", () => {
    // P53-T1: every result opens the person it names, the two Mary Joneses born the same day included; reload and Back keep it.
    for (const p of DEMO_PATIENTS) {
        test(`the result for ${p.given} ${p.family}, ${p.number}, opens that patient's summary`, async ({
            page,
        }) => {
            await page.goto("/find-patient");
            await expect(page.getByRole("button", { name: "Search", exact: true })).toBeEnabled();
            await page.getByLabel("Family name").fill(p.family);
            await page.getByLabel("Given name").fill(p.given);
            await page.getByRole("button", { name: "Search" }).click();
            await page.getByRole("link", { name: `NHS number ${p.number}`, exact: false }).click();
            await expect(page).toHaveURL(new RegExp(`/patient-summary\\?patient=${p.key}$`));
            expect(page.url()).not.toContain(p.number.replaceAll(" ", ""));
            const firstMedicine = p.medicines[0].segments.map((s) => s.text).join("");
            const check = async () => {
                const banner = page.getByRole("region", {
                    name: `Patient details: ${p.family}, ${p.given}`,
                });
                await expect(banner).toContainText(p.number);
                await expect(banner.locator("time")).toHaveAttribute("datetime", p.born);
                await expect(page.locator(".medication-view").first()).toContainText(
                    firstMedicine,
                    { ignoreCase: true },
                );
            };
            await check();
            await page.reload();
            await check();
            await page.goBack();
            await expect(page).toHaveURL(/\/find-patient$/);
        });
    }

    test("a key that names no one, or an old ?nhs= address, shows no patient, and a way back to the search", async ({
        page,
    }) => {
        await page.goto("/patient-summary?nhs=9434765897");
        await expect(page.getByRole("heading", { name: "No patient record" })).toBeVisible();
        await expect(page.locator(".patient-banner")).toHaveCount(0);
        await page.goto("/patient-summary?patient=nobody");
        await expect(page.getByRole("heading", { name: "No patient record" })).toBeVisible();
        await expect(page.getByRole("link", { name: "Find a patient" })).toHaveAttribute(
            "href",
            "/find-patient",
        );
        await expect(page.locator(".patient-banner")).toHaveCount(0);
        await expect(page.locator(".medication-view")).toHaveCount(0);
    });

    test("switching patient keeps the address in step, so a reload shows the same patient", async ({
        page,
    }) => {
        await page.goto(`/patient-summary?patient=${DEMO_PATIENTS[0].key}`);
        await page.getByLabel("Patient", { exact: true }).selectOption(DEMO_PATIENTS[5].key);
        await expect(page).toHaveURL(new RegExp(`patient=${DEMO_PATIENTS[5].key}$`));
        await page.reload();
        await expect(
            page.getByRole("region", { name: "Patient details: OKAFOR, Chidi" }),
        ).toBeVisible();
    });
    test("P59-T3: case and Unicode variants of a Welsh name find one record, shown in its own spelling", async ({
        page,
    }) => {
        // The given name typed three ways: precomposed, decomposed (a and a combining circumflex) and upper case.
        const queries = [
            ["ap Gruffydd", "Siân"],
            ["AP GRUFFYDD", "Sia\u0302n"],
            ["Ap  gruffydd ", "SIÂN"],
        ];
        for (const [family, given] of queries) {
            await page.goto("/find-patient");
            await expect(page.getByRole("button", { name: "Search", exact: true })).toBeEnabled();
            await page.getByLabel("Family name").fill(family);
            await page.getByLabel("Given name").fill(given);
            await page.keyboard.press("Enter");
            await expect(page.getByRole("heading", { name: "1 patient matches" })).toBeFocused();
            const row = page
                .getByRole("table", { name: "Matching patients" })
                .getByRole("row")
                .nth(1);
            await expect(row.getByRole("rowheader")).toHaveText("ap Gruffydd, Siân");
            await expect(row).toContainText("943 476 5935");
        }
        const link = page.getByRole("link", { name: /^Open record for Siân ap Gruffydd, / });
        await expect(link).toHaveAccessibleName(
            "Open record for Siân ap Gruffydd, 15 Jun 1984, NHS number 943 476 5935",
        );
        await link.click();
        const banner = page.getByRole("region", { name: "Patient details: ap Gruffydd, Siân" });
        await expect(banner.locator("dd").first()).toHaveText("ap Gruffydd, Siân");
        // The page holds the precomposed spelling, as stored: never upper-cased, unaccented or decomposed.
        expect(await banner.locator("dd").first().textContent()).toBe("ap Gruffydd, Si\u00e2n");
    });

    test("P59-T2: an exact NHS number finds one patient, grouped or not, and stays out of the address", async ({
        page,
    }) => {
        const form = page.getByRole("search", { name: "Find by NHS number" });
        const input = form.getByLabel("NHS number");
        const find = form.getByRole("button", { name: "Find by NHS number" });
        await page.goto("/find-patient");
        await expect(page.getByRole("button", { name: "Search", exact: true })).toBeEnabled();
        for (const typed of ["943 476 5927", "9434765927"]) {
            await input.fill(typed);
            await find.press("Enter");
            // Focus goes to the results, never into the record: one match still waits for a choice.
            await expect(page.getByRole("heading", { name: "1 patient matches" })).toBeFocused();
            await expect(page).toHaveURL(/\/find-patient$/);
            const rows = page.getByRole("table", { name: "Matching patients" }).getByRole("row");
            await expect(rows).toHaveCount(2);
            // The second Mary Jones, not the first: the number tells two people with one name and birthday apart.
            await expect(rows.nth(1)).toContainText("943 476 5927");
            await expect(rows.nth(1)).not.toContainText("943 476 5994");
            await expect(input).not.toHaveAttribute("aria-invalid");
        }
        await page.getByRole("link", { name: /NHS number 943 476 5927$/ }).click();
        await expect(page).toHaveURL(/\/patient-summary\?patient=h2c6$/);
        expect(page.url()).not.toContain("9434765927");
    });

    test("P59-T2: an invalid NHS number is kept as typed, explained and finds no one; an unknown valid one finds no one", async ({
        page,
    }) => {
        const form = page.getByRole("search", { name: "Find by NHS number" });
        const input = form.getByLabel("NHS number");
        await page.goto("/find-patient");
        await expect(page.getByRole("button", { name: "Search", exact: true })).toBeEnabled();
        const cases = [
            ["943 476 5928", "This is not a valid NHS number. Check each digit and try again"],
            ["943 476 592", "An NHS number is 10 digits long"],
            ["943-476-59x7", "An NHS number has numbers only, with spaces if you like"],
            ["", "Enter an NHS number"],
        ];
        for (const [typed, message] of cases) {
            await input.fill(typed);
            await form.getByRole("button", { name: "Find by NHS number" }).click();
            await expect(input).toBeFocused();
            await expect(input).toHaveValue(typed);
            await expect(input).toHaveAttribute("aria-invalid", "true");
            await expect(input).toHaveAccessibleDescription(message);
            await expect(page.getByRole("table", { name: "Matching patients" })).toHaveCount(0);
        }
        // Valid, but nobody here has it.
        await input.fill("943 476 5900");
        await form.getByRole("button", { name: "Find by NHS number" }).click();
        await expect(page.getByRole("heading", { name: "No patients match" })).toBeFocused();
        await expect(input).not.toHaveAttribute("aria-invalid");
        await expect(page).toHaveURL(/\/find-patient$/);
    });

    test("P53-T11: an empty search says what it searched", async ({ page }) => {
        await page.goto("/find-patient");
        await expect(page.getByRole("button", { name: "Search", exact: true })).toBeEnabled();
        await page.getByLabel("Family name").fill("NOBODY");
        await page.keyboard.press("Enter");
        await expect(page.getByRole("heading", { name: "No patients match" })).toBeFocused();
        await expect(page.locator(".find-patient-scope")).toHaveText(
            "Searched: this example's invented patients only, not a national or local register.",
        );
    });

    test("a single match is listed with two identifiers and not opened", async ({ page }) => {
        await page.goto("/find-patient");
        await expect(page.getByRole("button", { name: "Search", exact: true })).toBeEnabled();
        await page.getByLabel("Family name").fill("Okafor");
        await page.keyboard.press("Enter");
        await expect(page.getByRole("heading", { name: "1 patient matches" })).toBeFocused();
        await expect(page).toHaveURL(/\/find-patient$/);
        const row = page.getByRole("table", { name: "Matching patients" }).getByRole("row").nth(1);
        await expect(row).toContainText("12 Jul 1990");
        await expect(row).toContainText("943 476 5897");
    });

    test("possible duplicates are marked side by side, and no results is said in words", async ({
        page,
    }) => {
        await page.goto("/find-patient");
        await expect(page.getByRole("button", { name: "Search", exact: true })).toBeEnabled();
        await page.getByLabel("Family name").fill("Jones");
        await page.getByLabel("Given name").fill("Mary");
        await page.getByRole("button", { name: "Search" }).click();
        await expect(page.locator("tr[data-possible-duplicate]")).toHaveCount(2);
        await expect(page.getByText("Possible duplicate record").first()).toBeVisible();
        await page.getByLabel("Family name").fill("Nobody");
        await page.getByRole("button", { name: "Search" }).click();
        await expect(page.getByRole("heading", { name: "No patients match" })).toBeVisible();
    });
});

test.describe("review of systems", () => {
    test("no answer is chosen at first, and all-others-absent sets only the unanswered", async ({
        page,
    }) => {
        await page.goto("/review-of-systems");
        const cough = page.getByRole("radiogroup", { name: "Cough" });
        for (const answer of ["Present", "Absent", "Not asked"])
            await expect(cough.getByRole("radio", { name: answer })).not.toBeChecked();
        // Answer one symptom by keyboard: Tab into the group, then Space chooses the first answer.
        await cough.getByRole("radio", { name: "Present" }).focus();
        await page.keyboard.press("Space");
        await expect(cough.getByRole("radio", { name: "Present" })).toBeChecked();
        await page.getByRole("button", { name: "All other respiratory symptoms absent" }).click();
        await expect(cough.getByRole("radio", { name: "Present" })).toBeChecked();
        await expect(
            page
                .getByRole("radiogroup", { name: "Breathlessness" })
                .getByRole("radio", { name: "Absent" }),
        ).toBeChecked();
        await expect(
            page.getByRole("radiogroup", { name: "Wheeze" }).getByRole("radio", { name: "Absent" }),
        ).toBeChecked();
        // The other body system is untouched.
        await expect(
            page
                .getByRole("radiogroup", { name: "Chest pain" })
                .getByRole("radio", { name: "Absent" }),
        ).not.toBeChecked();
    });
});

test.describe("results inbox", () => {
    test("select-all is mixed while only some rows are chosen", async ({ page }) => {
        await page.goto("/results-inbox");
        const all = page.getByRole("checkbox", { name: "Select all results" });
        await page.getByRole("checkbox", { name: "Select Potassium for JONES, Mary" }).check();
        await expect
            .poll(() => all.evaluate((el: HTMLInputElement) => el.indeterminate))
            .toBe(true);
        await all.check();
        await expect(page.getByRole("checkbox", { name: /^Select .+ for / })).toHaveCount(3);
        for (const box of await page.getByRole("checkbox", { name: /^Select .+ for / }).all())
            await expect(box).toBeChecked();
        await expect
            .poll(() => all.evaluate((el: HTMLInputElement) => el.indeterminate))
            .toBe(false);
    });

    test("a bulk action says what it did once, in words per row, and focus stays on its button", async ({
        page,
    }) => {
        await page.goto("/results-inbox");
        const status = page.getByRole("status");
        const review = page.getByRole("button", { name: "Mark selected as reviewed" });
        await review.click();
        await expect(status).toHaveText("Select at least one result first.");
        await page.getByRole("checkbox", { name: "Select Sodium for NGUYEN, Linh" }).check();
        await review.focus();
        await page.keyboard.press("Enter");
        await expect(status).toHaveText("1 marked as reviewed.");
        await expect(review).toBeFocused();
        const row = page.getByRole("row", { name: /NGUYEN, Linh/ });
        await expect(row).toContainText("Reviewed by Dr A. Rahman at 09:30");
        await expect(page.getByRole("row", { name: /JONES, Mary/ })).toContainText("Not reviewed");
        await expect(page.locator(".results-inbox-coverage")).toContainText("2 not yet reviewed");
    });

    test("flags and priority are words, not colour", async ({ page }) => {
        await page.goto("/results-inbox");
        const jones = page.getByRole("row", { name: /JONES, Mary/ });
        await expect(jones).toContainText("High");
        await expect(jones).toContainText("Urgent");
        await expect(jones).toHaveAttribute("data-priority", "urgent");
    });
});

// P53-T11 (the WelshPAS and NHS Wales App audit): a patient's empty list and a clerk's full one can both be true when their
// scopes differ, so each list names its place or service and its period beside it.
for (const [path, scope] of [
    ["/flow-board", /Riverside Clinic outpatients \(invented\), today only/],
    ["/results-inbox", /Example General Practice \(invented\), results received today/],
    ["/ward-board", /Ward 7, Riverside Hospital \(invented\), now\. Other wards are not shown\./],
    [
        "/community-visits",
        /Nurse K Example's round \(invented\), 1 December 2026, on this device only\./,
    ],
] as const)
    test(`P53-T11: ${path} names the scope of its list`, async ({ page }) => {
        await page.goto(path);
        await expect(page.locator("main")).toContainText(scope);
    });
