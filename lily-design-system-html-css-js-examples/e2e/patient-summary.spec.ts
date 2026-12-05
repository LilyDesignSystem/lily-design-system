import { test, expect, type Page } from "@playwright/test";

// The patient summary, ported from the SvelteKit reference (e2e/healthcare-pages.spec.ts and e2e/clinic-pages.spec.ts there):
// axe and the responsive sweep cover it in e2e/accessibility.spec.ts and e2e/responsive.spec.ts. The three IPS sections, each with a reason when it has nothing to show; one patient's details everywhere on the page.

const banner = (page: Page, name: string) =>
    page.getByRole("region", { name: `Patient details: ${name}` });
const ALEXANDRA = /943 476 5919|3 February 1949|Penicillin|metformin|4\.6 mmol/;
const ALEXANDER = /943 476 5870|3 February 1979|amlodipine|3\.9 mmol/;
const patientSelect = (page: Page) => page.getByLabel("Patient", { exact: true });

async function open(page: Page, path = "/patient-summary.html") {
    await page.goto(path);
    await expect(patientSelect(page)).toBeEnabled();
}

test("the patient summary has the three IPS sections, and an empty one says why", async ({
    page,
}) => {
    await open(page);
    await expect(page.getByRole("article", { name: "Patient summary" })).toBeVisible();
    for (const name of ["Allergies and intolerances", "Medication summary", "Problems"])
        await expect(page.getByRole("region", { name })).toBeVisible();
    const contents = page.getByRole("navigation", { name: "Contents" }).getByRole("link");
    await expect(contents).toHaveText([
        "Allergies and intolerances",
        "Medication summary",
        "Problems",
        "Results",
    ]);
    await expect(page.locator('section[data-status="omitted"]')).toHaveCount(0);
    await expect(page.getByRole("region", { name: "Problems" })).toHaveAttribute(
        "data-code",
        "11450-4",
    );
    await expect(page.getByText("No problems were recorded at the last review.")).toBeVisible();
    await expect(page.getByRole("region", { name: "Problems" })).toContainText(
        "No information about current problems is available",
    );
    await expect(page.locator(".medication-view-tall-man")).toHaveText("ALAZINE");
    await expect(page.locator(".problem-record-list")).toHaveAttribute(
        "data-status",
        "not-recorded",
    );
    await expect(page.locator(".medication-record-list-item-status").first()).toHaveText("Active");
    await expect(page.locator(".allergy-record-list-item")).toHaveAttribute(
        "data-criticality",
        "high",
    );
    // Coded values (P28-T9): hidden until asked for, then beside each entry.
    await expect(page.getByText("ATC A10BA02")).toBeHidden();
    await page.getByRole("button", { name: "Show codes" }).press("Enter");
    await expect(page.getByText("ATC A10BA02")).toBeVisible();
    await expect(page.getByText("SNOMED CT 373270004")).toBeVisible();
    await expect(page.locator(".medication-view-strength").last()).toHaveText("0.05 mg");
});

test("a section that cannot load says so in words, offers a retry, and announces only the retry", async ({
    page,
}) => {
    await open(page);
    const results = page.getByRole("region", { name: "Results" });
    await expect(results).toHaveAttribute("data-status", "unavailable");
    await expect(results).toContainText("This does not mean there are none");
    await expect(page.locator(".patient-summary-results-status")).toHaveText("");
    await expect(page.locator("main").getByRole("alert")).toHaveCount(0);
    await results.getByRole("button", { name: "Try again" }).click();
    await expect(results).toContainText("Potassium 4.6 mmol/L");
    await expect(page.locator(".patient-summary-results-status")).toHaveText("Results loaded");
});

test("the banner names the patient with two more identifiers, on screen and in print", async ({
    page,
}) => {
    await open(page);
    for (const media of ["screen", "print"] as const) {
        await page.emulateMedia({ media });
        const details = banner(page, "EXAMPLE, Alexandra");
        await expect(details).toBeVisible();
        for (const text of ["EXAMPLE, Alexandra", "3 February 1949", "943 476 5919"])
            await expect(details.getByText(text, { exact: true })).toBeVisible();
        await expect(
            page.getByRole("article", { name: "Patient summary" }).getByRole("region").first(),
        ).toHaveAccessibleName("Patient details: EXAMPLE, Alexandra");
    }
});

test("switching patient replaces the banner and every section", async ({ page }) => {
    await open(page);
    const article = page.getByRole("article", { name: "Patient summary" });
    await expect(article).toContainText("943 476 5919");
    await patientSelect(page).selectOption("q4m9");
    await expect(banner(page, "EXAMPLE, Alexander")).toContainText("943 476 5870");
    await expect(banner(page, "EXAMPLE, Alexandra")).toHaveCount(0);
    await expect(article).not.toContainText(ALEXANDRA);
    await expect(article).toContainText("No known allergies");
    await expect(article).toContainText("amlodipine");
    await expect(page.locator(".patient-summary-switched")).toHaveText(
        "Now showing EXAMPLE, Alexander, born 3 February 1979",
    );
    expect(await article.innerHTML()).not.toMatch(ALEXANDRA);
});

test("P59-T1: an empty allergy list says why, and only a confirmed one says none are known", async ({
    page,
}) => {
    await open(page);
    const section = page.getByRole("region", { name: "Allergies and intolerances" });
    const list = section.locator(".allergy-record-list");
    await expect(list).toHaveAttribute("data-status", "known");
    await expect(section).toContainText("Penicillin");
    await expect(section).toContainText("Anaphylaxis");
    const empty = [
        ["q4m9", "none-known", "No known allergies"],
        ["h2c6", "not-recorded", "Allergies not recorded"],
        ["m5p1", "unavailable", "Allergy record unavailable. This does not mean there are none."],
    ] as const;
    for (const [key, status, words] of empty) {
        await patientSelect(page).selectOption(key);
        await expect(list).toHaveAttribute("data-status", status);
        await expect(section).toHaveAttribute("data-status", status);
        await expect(list.locator("li")).toHaveText([words]);
        await expect(page.getByRole("list", { name: words })).toBeVisible();
        if (status !== "none-known") await expect(section).not.toContainText("No known allergies");
    }
    await patientSelect(page).selectOption("t8w3");
    await expect(list).toHaveAttribute("data-status", "known");
    await expect(list.locator(".allergy-record-list-item")).toContainText("Rash");
    await expect(section).not.toContainText("No known allergies");
});

test("a late answer is never shown under another patient, and a retry is that patient's", async ({
    page,
}) => {
    await open(page);
    const results = page.getByRole("region", { name: "Results" });
    const article = page.getByRole("article", { name: "Patient summary" });
    await results.getByRole("button", { name: "Try again" }).click();
    await expect(page.locator(".patient-summary-results-status")).toHaveText(
        "Loading results for EXAMPLE, Alexandra",
    );
    await patientSelect(page).selectOption("q4m9");
    await page.waitForTimeout(1200);
    await expect(results).toHaveAttribute("data-status", "unavailable");
    await expect(article).not.toContainText(ALEXANDRA);
    await expect(page.locator(".patient-summary-results-status")).toHaveText("");
    await results.getByRole("button", { name: "Try again" }).click();
    await expect(results).toContainText("3.9 mmol/L");
    await expect(results.locator("[data-results-for]")).toHaveAttribute("data-results-for", "q4m9");
    await patientSelect(page).selectOption("r7k2");
    await expect(article).not.toContainText(ALEXANDER);
});

test("a key that names no one, or an old ?nhs= address, shows no patient, and a way back to the search", async ({
    page,
}) => {
    await page.goto("/patient-summary.html?nhs=9434765897");
    await expect(page.getByRole("heading", { name: "No patient record" })).toBeVisible();
    await expect(page.locator(".patient-banner")).toHaveCount(0);
    await page.goto("/patient-summary.html?patient=nobody");
    await expect(page.getByRole("heading", { name: "No patient record" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Find a patient" })).toHaveAttribute(
        "href",
        "find-patient.html",
    );
    await expect(page.locator(".patient-banner")).toHaveCount(0);
    await expect(page.locator(".medication-view")).toHaveCount(0);
});

test("a key opens that patient, and switching keeps the address in step, so a reload shows the same patient", async ({
    page,
}) => {
    await open(page, "/patient-summary.html?patient=w3n8");
    await expect(banner(page, "ap Gruffydd, Siân")).toBeVisible();
    await patientSelect(page).selectOption("q4m9");
    await expect(page).toHaveURL(/patient=q4m9$/);
    await page.reload();
    await expect(banner(page, "EXAMPLE, Alexander")).toBeVisible();
});

test("P65-T2: a patient's page shows only the clinical facts the record holds", async ({
    page,
}) => {
    await open(page);
    const select = page.getByLabel("Patient", { exact: true });
    await expect(select).toBeEnabled();
    const item = page.locator(".allergy-record-list-item");
    const form = page.locator(".medication-view-form");
    await expect(item).toHaveAttribute("data-verification-status", "confirmed");
    await expect(item).toContainText("Severe");

    await select.selectOption("t8w3");
    await expect(item).toContainText("Latex");
    await expect(item).toHaveAttribute("data-verification-status", "unconfirmed");
    await expect(item).toHaveAttribute("data-severity", "mild");
    await expect(item).toHaveAttribute("data-criticality", "low");
    await expect(item).toContainText("Unconfirmed");
    await expect(item).toContainText("Updated 18 Sep 2026");
    await expect(item).not.toContainText("Severe");
    await expect(form).toHaveText(["capsule"]);

    await select.selectOption("c9d4");
    await expect(item).toContainText("Peanut");
    await expect(item).toHaveAttribute("data-verification-status", "confirmed");
    await expect(item).not.toHaveAttribute("data-severity");
    await expect(item).not.toHaveAttribute("data-criticality");
    for (const part of ["severity", "criticality", "updated"])
        await expect(page.locator(`.allergy-record-list-item-${part}`)).toHaveCount(0);
    await expect(form).toHaveText(["inhaler"]);
    await expect(page.locator(".medication-view-route")).toHaveCount(0);
});

test("P65-T10: pressing retry twice gives one result, and the contents and the section agree", async ({
    page,
}) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await open(page);
    const results = page.getByRole("region", { name: "Results" });
    const entry = page.locator(
        '.international-patient-summary-contents li[data-section="results"]',
    );
    const retry = results.getByRole("button", { name: "Try again" });
    await expect(entry).toHaveAttribute("data-status", "unavailable");
    await retry.click();
    await retry.click();
    await expect(results).toHaveAttribute("data-status", "known");
    await page.waitForTimeout(900); // long enough for a second request, had one been left running
    await expect(results.locator("[data-results-for]")).toHaveCount(1);
    await expect(entry).toHaveAttribute("data-status", "known");

    // A switch while a request is running: both say unavailable for the next patient, and stay so.
    await patientSelect(page).selectOption("q4m9");
    await expect(entry).toHaveAttribute("data-status", "unavailable");
    await retry.click();
    await patientSelect(page).selectOption("t8w3");
    await page.waitForTimeout(900);
    await expect(results).toHaveAttribute("data-status", "unavailable");
    await expect(entry).toHaveAttribute("data-status", "unavailable");
    expect(errors).toEqual([]);
});
