import { test, expect } from "@playwright/test";
import { DEMO_PATIENTS } from "../../shared/demo-patients";

// Find a patient, ported from the SvelteKit reference (e2e/clinic-pages.spec.ts there). axe and the responsive sweep cover the
// page in e2e/accessibility.spec.ts and e2e/responsive.spec.ts.

test.describe("find a patient", () => {
    // P53-T1: every result opens the person it names, the two Mary Joneses born the same day included; reload and Back keep it.
    for (const p of DEMO_PATIENTS) {
        test(`the result for ${p.given} ${p.family}, ${p.number}, opens that patient's summary`, async ({
            page,
        }) => {
            await page.goto("/find-patient.html");
            await expect(page.getByRole("button", { name: "Search", exact: true })).toBeEnabled();
            await page.getByLabel("Family name").fill(p.family);
            await page.getByLabel("Given name").fill(p.given);
            await page.getByRole("button", { name: "Search" }).click();
            await page.getByRole("link", { name: `NHS number ${p.number}`, exact: false }).click();
            await expect(page).toHaveURL(new RegExp(`/patient-summary\\.html\\?patient=${p.key}$`));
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
            await expect(page).toHaveURL(/\/find-patient\.html$/);
        });
    }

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
            await page.goto("/find-patient.html");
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
        await page.goto("/find-patient.html");
        await expect(page.getByRole("button", { name: "Search", exact: true })).toBeEnabled();
        for (const typed of ["943 476 5927", "9434765927"]) {
            await input.fill(typed);
            await find.press("Enter");
            // Focus goes to the results, never into the record: one match still waits for a choice.
            await expect(page.getByRole("heading", { name: "1 patient matches" })).toBeFocused();
            await expect(page).toHaveURL(/\/find-patient\.html$/);
            const rows = page.getByRole("table", { name: "Matching patients" }).getByRole("row");
            await expect(rows).toHaveCount(2);
            // The second Mary Jones, not the first: the number tells two people with one name and birthday apart.
            await expect(rows.nth(1)).toContainText("943 476 5927");
            await expect(rows.nth(1)).not.toContainText("943 476 5994");
            await expect(input).not.toHaveAttribute("aria-invalid");
        }
        await page.getByRole("link", { name: /NHS number 943 476 5927$/ }).click();
        await expect(page).toHaveURL(/\/patient-summary\.html\?patient=h2c6$/);
        expect(page.url()).not.toContain("9434765927");
    });

    test("P59-T2: an invalid NHS number is kept as typed, explained and finds no one; an unknown valid one finds no one", async ({
        page,
    }) => {
        const form = page.getByRole("search", { name: "Find by NHS number" });
        const input = form.getByLabel("NHS number");
        await page.goto("/find-patient.html");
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
        await expect(page).toHaveURL(/\/find-patient\.html$/);
    });

    test("P53-T11: an empty search says what it searched", async ({ page }) => {
        await page.goto("/find-patient.html");
        await expect(page.getByRole("button", { name: "Search", exact: true })).toBeEnabled();
        await page.getByLabel("Family name").fill("NOBODY");
        await page.keyboard.press("Enter");
        await expect(page.getByRole("heading", { name: "No patients match" })).toBeFocused();
        await expect(page.locator(".find-patient-scope")).toHaveText(
            "Searched: this example's invented patients only, not a national or local register.",
        );
    });

    test("a single match is listed with two identifiers and not opened", async ({ page }) => {
        await page.goto("/find-patient.html");
        await expect(page.getByRole("button", { name: "Search", exact: true })).toBeEnabled();
        await page.getByLabel("Family name").fill("Okafor");
        await page.keyboard.press("Enter");
        await expect(page.getByRole("heading", { name: "1 patient matches" })).toBeFocused();
        await expect(page).toHaveURL(/\/find-patient\.html$/);
        const row = page.getByRole("table", { name: "Matching patients" }).getByRole("row").nth(1);
        await expect(row).toContainText("12 Jul 1990");
        await expect(row).toContainText("943 476 5897");
    });

    test("possible duplicates are marked side by side, and no results is said in words", async ({
        page,
    }) => {
        await page.goto("/find-patient.html");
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
