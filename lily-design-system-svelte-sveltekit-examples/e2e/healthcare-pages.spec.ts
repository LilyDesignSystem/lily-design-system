import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

// The clinical example pages (spec/healthcare-ui item 9, P27-T9): each passes axe at WCAG 2.2 AA, and each keeps its own
// safety rule: words, never colour alone; a reason, never a blank; changes summarised, not announced cell by cell.

const PAGES = [
    "/patient-summary",
    "/ward-board",
    "/medicines-administration",
    "/observations-chart",
    "/handover",
];
const WCAG = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

for (const path of PAGES) {
    test(`${path} passes axe`, async ({ page }) => {
        await page.goto(path);
        await expect(page.locator("main")).toBeVisible();
        const { violations } = await new AxeBuilder({ page }).withTags(WCAG).analyze();
        expect(
            violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target[0]).join(", ")}`),
        ).toEqual([]);
    });
}

test("the patient summary has the three IPS sections, and an empty one says why", async ({
    page,
}) => {
    await page.goto("/patient-summary");
    await expect(page.getByRole("article", { name: "Patient summary" })).toBeVisible();
    for (const name of ["Allergies and intolerances", "Medication summary", "Problems"])
        await expect(page.getByRole("region", { name })).toBeVisible();
    // The contents link to each section, in order; nothing is missing, so nothing is added.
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
    await expect(page.locator(".medication-view-strength").last()).toHaveText("0.05 mg");
});

test("the ward board summarises a change in one status line", async ({ page }) => {
    await page.goto("/ward-board");
    const status = page.getByRole("status");
    await expect(status).toHaveText("1 free, 1 being cleaned, of 4 beds");
    // The button is disabled until the page's script is ready, and press() does not wait for it to be enabled.
    const finish = page.getByRole("button", { name: "Mark cleaning finished" });
    await expect(finish).toBeEnabled();
    await finish.press("Enter");
    await expect(status).toHaveText("2 free, 0 being cleaned, of 4 beds");
    expect(
        await page.locator("main").locator("[aria-live], [role=status], [role=alert]").count(),
    ).toBe(1);
    await expect(page.getByRole("row", { name: /Bed 2/ })).toContainText("Medium");
});

test("every administration on the chart is words", async ({ page }) => {
    await page.goto("/medicines-administration");
    const cells = page.locator("tbody td[data-status]");
    expect(await cells.count()).toBe(8);
    for (const text of await cells.allTextContents()) expect(text.trim().length).toBeGreaterThan(0);
    const row = page.getByRole("row", { name: /enoxaparin/ });
    await expect(row).toContainText("Omitted 08:10: patient refused");
    // The product on the box and the prescribed dose differ, and each is in its own cell.
    await expect(row.getByRole("rowheader")).toContainText("60\u00a0mg");
    await expect(row.getByRole("cell").first()).toHaveText("40\u00a0mg subcutaneous");
});

test("the medicines chart names its patient and its date, and prints them", async ({ page }) => {
    await page.goto("/medicines-administration");
    const banner = page.getByRole("region", { name: "Patient details: EXAMPLE, Alex" });
    for (const media of ["screen", "print"] as const) {
        await page.emulateMedia({ media });
        await expect(banner).toContainText("Invented-0001");
        await expect(page.locator("main time[datetime='2026-11-14']")).toHaveText(
            "14 November 2026",
        );
        await expect(page.getByText("Omitted 08:10: patient refused")).toBeVisible();
    }
    await expect(page.locator("main")).not.toContainText("today");
});

test("the observations chart has one source: a new reading changes the headline, chart, table and score", async ({
    page,
}) => {
    await page.goto("/observations-chart");
    const agree = async (rate: string, time: string, count: number, flag: string, band: string) => {
        await expect(page.locator(".observation-view-value").first()).toHaveText(rate);
        await expect(
            page.getByRole("img", { name: new RegExp(`${rate} at ${time}$`) }),
        ).toBeVisible();
        const rows = page.getByRole("table", { name: /Respiration rate/ }).locator("tbody tr");
        await expect(rows).toHaveCount(count);
        await expect(rows.last()).toContainText(rate);
        await expect(rows.last()).toContainText(flag);
        await expect(page.locator(".early-warning-score-view")).toHaveAttribute("data-band", band);
    };
    await agree("26", "18:00", 5, "High", "medium");
    await expect(page.locator(".observation-view-flag").first()).toHaveText("High");
    await page.getByRole("button", { name: "Show the 22:00 reading" }).click();
    await agree("16", "22:00", 6, "None", "low");
    await expect(
        page.locator(".observation-view").first().locator(".observation-view-flag"),
    ).toHaveCount(0);
});

// GTAB-085 (archived NHS CUI graph guidance; spec/lessons/giussepe198/common-user-interface): an hour occupies the same
// horizontal distance anywhere on the time axis. P61-T1.
test("the observations chart plots elapsed time, and a revealed reading moves nothing already plotted", async ({
    page,
}) => {
    await page.goto("/observations-chart");
    const marks = page.locator(".line-chart circle[data-time]");
    const xs = async () =>
        Object.fromEntries(
            await marks.evaluateAll((cs) =>
                cs.map((c) => [c.getAttribute("data-time"), Number(c.getAttribute("cx"))]),
            ),
        ) as Record<string, number>;
    const before = await xs();
    // 06:00 to 07:00 is one hour, 07:00 to 10:00 is three: the gaps are 1 to 3.
    expect((before["10:00"] - before["07:00"]) / (before["07:00"] - before["06:00"])).toBeCloseTo(
        3,
        6,
    );
    // The polyline goes through the same points as the marks.
    const line = await page.locator(".line-chart polyline").getAttribute("points");
    expect(line?.split(" ").map((p) => Number(p.split(",")[0]))).toEqual(Object.values(before));
    // The table's times are the plotted times.
    const rows = page.getByRole("table", { name: /Respiration rate/ }).locator("tbody th time");
    await expect(rows).toHaveText(Object.keys(before));
    await page.getByRole("button", { name: "Show the 22:00 reading" }).click();
    await expect(marks).toHaveCount(6);
    const after = await xs();
    for (const [time, x] of Object.entries(before)) expect(after[time]).toBe(x);
    // 18:00 to 22:00 is four hours: four times the first gap.
    expect((after["22:00"] - after["18:00"]) / (before["07:00"] - before["06:00"])).toBeCloseTo(
        4,
        6,
    );
    await expect(rows).toHaveText(Object.keys(after));
    await expect(page.getByRole("img", { name: /16 at 22:00$/ })).toBeVisible();
});

test("P61-T2: a historical snapshot is read-only, unchanged by the current board, and returns focus", async ({
    page,
    browserName,
}) => {
    await page.goto("/ward-board");
    const finish = page.getByRole("button", { name: "Mark cleaning finished" });
    await expect(finish).toBeEnabled();
    await finish.press("Enter");
    await expect(page.getByRole("status")).toHaveText("2 free, 0 being cleaned, of 4 beds");
    const opener = page.getByRole("button", { name: "View the 06:00 snapshot" });
    await opener.focus();
    await page.keyboard.press("Enter");
    const snapshot = page.getByRole("region", {
        name: /^Ward 7 as it was at 14 November 2026, 06:00$/,
    });
    await expect(snapshot.getByRole("heading", { level: 2 })).toBeFocused();
    await expect(snapshot.locator("time")).toHaveAttribute("datetime", "2026-11-14T06:00");
    // The bed the current board just freed is still being cleaned in the snapshot, and its summary is its own.
    await expect(snapshot.getByRole("row", { name: /Bed 3/ })).toContainText("Being cleaned");
    await expect(snapshot.locator(".ward-board-snapshot-summary")).toHaveText(
        "0 free, 1 being cleaned, of 4 beds",
    );
    // No cleaning action, and nothing live, in the past.
    await expect(page.getByRole("button", { name: "Mark cleaning finished" })).toHaveCount(0);
    await expect(
        page.locator("main").locator("[aria-live], [role=status], [role=alert]"),
    ).toHaveCount(0);
    // Tab passes the snapshot's scrollable table region, then reaches the way back. WebKit, like Safari, Tabs past buttons
    // unless Alt is held.
    const back = page.getByRole("button", { name: "Return to the current board" });
    for (let i = 0; i < 3 && !(await back.evaluate((b) => b === document.activeElement)); i++)
        await page.keyboard.press(browserName === "webkit" ? "Alt+Tab" : "Tab");
    await expect(back).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(opener).toBeFocused();
    await expect(page.getByRole("status")).toHaveText("2 free, 0 being cleaned, of 4 beds");
    await expect(page.getByRole("row", { name: /Bed 3/ })).toContainText("Free");
});

test("P61-T3: a dictated reading is reviewed by keyboard, and only Confirm changes the chart, by one reading", async ({
    page,
}) => {
    await page.goto("/observations-chart");
    const rows = page.getByRole("table", { name: /Respiration rate/ }).locator("tbody tr");
    const line = page.locator(".line-chart polyline");
    await expect(rows).toHaveCount(5);
    const before = await line.getAttribute("points");
    const section = page.getByRole("region", { name: "A dictated reading to review" });
    const fifteen = section.getByRole("radio", { name: "15 breaths/min" });
    const fifty = section.getByRole("radio", { name: "50 breaths/min" });
    const rate = section.getByRole("textbox", { name: "Rate to add, breaths/min" });
    // Both candidates start unselected, and the field is empty.
    await expect(fifteen).not.toBeChecked();
    await expect(fifty).not.toBeChecked();
    await expect(rate).toHaveValue("");
    const unchanged = async () => {
        await expect(rows).toHaveCount(5);
        expect(await line.getAttribute("points")).toBe(before);
    };
    // Choosing fills the field; the chart does not change.
    await fifteen.focus();
    await page.keyboard.press("Space");
    await expect(fifteen).toBeChecked();
    await expect(rate).toHaveValue("15");
    await unchanged();
    // A typed correction replaces the choice; still nothing on the chart.
    await rate.focus();
    await page.keyboard.press("ControlOrMeta+a");
    await page.keyboard.type("18");
    await expect(fifteen).not.toBeChecked();
    await unchanged();
    // Cancel discards it.
    await section.getByRole("button", { name: "Cancel" }).press("Enter");
    await expect(rate).toHaveValue("");
    await expect(fifteen).not.toBeChecked();
    await unchanged();
    // Confirm with nothing reviewed adds nothing and says why.
    await section.getByRole("button", { name: "Confirm the reading" }).press("Enter");
    await expect(rate).toBeFocused();
    await expect(rate).toHaveAttribute("aria-invalid", "true");
    await unchanged();
    // Choose 50 and confirm: exactly one reading, with that value, at the dictation time.
    await fifty.focus();
    await page.keyboard.press("Space");
    await section.getByRole("button", { name: "Confirm 50 breaths/min at 19:00" }).press("Enter");
    await expect(section.getByRole("status")).toHaveText("Added 50 breaths/min at 19:00");
    await expect(rows).toHaveCount(6);
    const added = rows.filter({ has: page.locator('time[datetime="19:00"]') });
    await expect(added).toHaveCount(1);
    await expect(added).toContainText("50");
    await expect(added).toContainText("High");
    expect((await line.getAttribute("points"))?.split(" ")).toHaveLength(6);
    await expect(page.locator(".observation-view-value").first()).toHaveText("50");
    await expect(page.locator(".observations-chart-unscored")).toHaveText(
        "NEWS2: not yet scored for the 19:00 reading",
    );
    // A second Confirm with the field now empty adds nothing.
    await section.getByRole("button", { name: "Confirm the reading" }).press("Enter");
    await expect(rows).toHaveCount(6);
});

test("a corrected result keeps seen, acknowledged and follow-up apart", async ({ page }) => {
    await page.goto("/observations-chart");
    const result = page.getByRole("region", { name: "Corrected potassium result" });
    await expect(result.locator("del")).toHaveText("6.1");
    for (const term of [
        "Sample collected",
        "Amended",
        "Responsible for follow-up",
        "Seen",
        "Acknowledged",
        "Follow-up",
    ])
        await expect(result.locator("dt").getByText(term, { exact: true })).toBeVisible();
});

test("the handover rehearsal is completed by keyboard alone, says nothing was sent, and keeps the text", async ({
    page,
    browserName,
}) => {
    await page.goto("/handover");
    const form = page.getByRole("form", { name: "SBAR handover rehearsal" });
    const fields = ["Situation", "Background", "Assessment", "Recommendation"];
    // The fields are off until the page's script runs.
    await expect(form.getByRole("textbox", { name: fields[0] })).toBeEnabled();
    await form.getByRole("textbox", { name: fields[0] }).focus();
    for (const [i, name] of fields.entries()) {
        await expect(form.getByRole("textbox", { name })).toBeFocused();
        await page.keyboard.type(`${name} text`);
        // Safari's Tab skips buttons unless Option is held, as a Safari user's keyboard does.
        await page.keyboard.press(
            i === fields.length - 1 && browserName === "webkit" ? "Alt+Tab" : "Tab",
        );
    }
    const button = page.getByRole("button", { name: "Rehearse handover" });
    await expect(button).toBeFocused();
    // Twice, as a person retrying would.
    for (let i = 0; i < 2; i++) {
        await page.keyboard.press("Enter");
        await expect(page.getByRole("status")).toContainText("Rehearsal only. Nothing was sent");
    }
    await expect(page.getByRole("status")).not.toContainText(/delivered|accepted|handover sent/i);
    await expect(form.getByRole("textbox", { name: "Situation" })).toHaveValue("Situation text");
    expect(new URL(page.url()).search).toBe("");
});

test("a handover draft stays with its patient", async ({ page }) => {
    await page.goto("/handover");
    const situation = page.getByRole("textbox", { name: "Situation" });
    await situation.fill("About the first person");
    await page.getByLabel("Patient").selectOption({ index: 1 });
    await expect(situation).toHaveValue("");
    await situation.fill("About the second person");
    await page.getByLabel("Patient").selectOption({ index: 0 });
    await expect(situation).toHaveValue("About the first person");
});

test.describe("the handover before its script runs", () => {
    test.use({ javaScriptEnabled: false });
    test("cannot submit a narrative: its fields are off and have no names, and it would not use GET", async ({
        page,
    }) => {
        await page.goto("/handover");
        const form = page.locator("form[aria-label='SBAR handover rehearsal']");
        await expect(form).toHaveAttribute("method", "post");
        await expect(form.locator("fieldset")).toHaveAttribute("disabled", "");
        for (const field of await form.locator("textarea, select").all()) {
            await expect(field).toBeDisabled();
            expect(await field.getAttribute("name")).toBeNull();
        }
    });
});

test("a section that cannot load says so in words, offers a retry, and announces only the retry", async ({
    page,
}) => {
    await page.goto("/patient-summary");
    const results = page.getByRole("region", { name: "Results" });
    await expect(results).toHaveAttribute("data-status", "unavailable");
    await expect(results).toContainText("This does not mean there are none");
    await expect(page.locator(".patient-summary-results-status")).toHaveText("");
    await expect(page.getByRole("alert")).toHaveCount(0);
    await results.getByRole("button", { name: "Try again" }).click();
    await expect(results).toContainText("Potassium 4.6 mmol/L");
    await expect(page.locator(".patient-summary-results-status")).toHaveText("Results loaded");
});

test.describe("the patient summary is one patient's (P50-T8)", () => {
    const banner = (page: import("@playwright/test").Page, name: string) =>
        page.getByRole("region", { name: `Patient details: ${name}` });
    const ALEXANDRA = /943 476 5919|3 February 1949|Penicillin|metformin|4\.6 mmol/;
    const ALEXANDER = /943 476 5870|3 February 1979|amlodipine|3\.9 mmol/;

    test("the banner names the patient with two more identifiers, on screen and in print", async ({
        page,
    }) => {
        await page.goto("/patient-summary");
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
        await page.goto("/patient-summary");
        const article = page.getByRole("article", { name: "Patient summary" });
        await expect(article).toContainText("943 476 5919");
        await page.getByLabel("Patient", { exact: true }).selectOption("q4m9");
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
        await page.goto("/patient-summary");
        const section = page.getByRole("region", { name: "Allergies and intolerances" });
        const list = section.locator(".allergy-record-list");
        await expect(list).toHaveAttribute("data-status", "known");
        await expect(section).toContainText("Penicillin");
        await expect(section).toContainText("Anaphylaxis");
        const empty = [
            ["q4m9", "none-known", "No known allergies"],
            ["h2c6", "not-recorded", "Allergies not recorded"],
            [
                "m5p1",
                "unavailable",
                "Allergy record unavailable. This does not mean there are none.",
            ],
        ] as const;
        for (const [key, status, words] of empty) {
            await page.getByLabel("Patient", { exact: true }).selectOption(key);
            await expect(list).toHaveAttribute("data-status", status);
            await expect(section).toHaveAttribute("data-status", status);
            await expect(list.locator("li")).toHaveText([words]);
            await expect(page.getByRole("list", { name: words })).toBeVisible();
            if (status !== "none-known")
                await expect(section).not.toContainText("No known allergies");
        }
        // Back to a record with an entry: its reaction is shown, and no status words with it.
        await page.getByLabel("Patient", { exact: true }).selectOption("t8w3");
        await expect(list).toHaveAttribute("data-status", "known");
        await expect(list.locator(".allergy-record-list-item")).toContainText("Rash");
        await expect(section).not.toContainText("No known allergies");
    });

    test("a late answer is never shown under another patient, and a retry is that patient's", async ({
        page,
    }) => {
        await page.goto("/patient-summary");
        const results = page.getByRole("region", { name: "Results" });
        const article = page.getByRole("article", { name: "Patient summary" });
        await results.getByRole("button", { name: "Try again" }).click();
        await expect(page.locator(".patient-summary-results-status")).toHaveText(
            "Loading results for EXAMPLE, Alexandra",
        );
        await page.getByLabel("Patient", { exact: true }).selectOption("q4m9");
        await page.waitForTimeout(1200);
        await expect(results).toHaveAttribute("data-status", "unavailable");
        await expect(article).not.toContainText(ALEXANDRA);
        await expect(page.locator(".patient-summary-results-status")).toHaveText("");
        await results.getByRole("button", { name: "Try again" }).click();
        await expect(results).toContainText("3.9 mmol/L");
        await expect(results.locator("[data-results-for]")).toHaveAttribute(
            "data-results-for",
            "q4m9",
        );
        await page.getByLabel("Patient", { exact: true }).selectOption("r7k2");
        await expect(article).not.toContainText(ALEXANDER);
    });
});

test("P65-T2: a patient's page shows only the clinical facts the record holds", async ({
    page,
}) => {
    await page.goto("/patient-summary");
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
