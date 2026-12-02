import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

// Responsibility through referral, admission and discharge (tasks.md P53-T2), ported from the SvelteKit reference, as in the React and HTML apps. One
// invented patient.

const field = (page: Page, name: string) => page.locator(`.pathway-status [data-field="${name}"]`);

test.beforeEach(async ({ page }) => {
    await page.goto("/referral-pathway/");
    await expect(page.getByRole("button", { name: "Refresh" })).toBeEnabled();
});

test("a returned referral names the handoff, the next action, its owner and when it is due", async ({
    page,
}) => {
    await expect(field(page, "stage")).toHaveText("Referral returned for more information");
    await expect(field(page, "handoff")).toHaveText(
        "From Cardiology, Riverside Hospital (invented) to Example Practice (invented)",
    );
    await expect(field(page, "owner")).toHaveText("Dr A Example, GP (invented)");
    await expect(field(page, "due")).toHaveText("5 December 2026");
});

test("after a declined transfer the patient is still in the same bed, and the location, team and next action say so after a refresh", async ({
    page,
}) => {
    await page.getByRole("button", { name: "GP resends; Cardiology accepts" }).click();
    await page.getByRole("button", { name: "Admit to Ward 4" }).click();
    await page.getByRole("button", { name: "Request a transfer to Ward 7" }).click();
    // The owner proves the request has rendered; only then is the location worth reading. Until the move is confirmed,
    // the bed stays.
    await expect(field(page, "owner")).toHaveText("Ward 7 nurse in charge (invented)");
    await expect(field(page, "location")).toHaveText(
        "Ward 4, bed 2, Riverside Hospital (invented)",
    );
    await page.getByRole("button", { name: "Ward 7 declines" }).click();
    await page.getByRole("button", { name: "Refresh" }).click();
    await expect(page.getByRole("status")).toHaveText("Refreshed: the record is as shown.");
    await expect(field(page, "location")).toHaveText(
        "Ward 4, bed 2, Riverside Hospital (invented)",
    );
    await expect(field(page, "team")).toHaveText("Medical admissions, Ward 4 (invented)");
    await expect(field(page, "next")).toHaveText("Ask the bed manager for another cardiology bed");
    await expect(field(page, "owner")).toHaveText("Ward 4 nurse in charge (invented)");
    await expect(page.locator(".pathway-history li").last()).toHaveText(
        "9 Dec 09:05: Ward 7 declined the transfer; still in Ward 4, bed 2",
    );
});

test("a confirmed move changes the bed, and discharge keeps an owner for the outstanding result", async ({
    page,
}) => {
    await page.getByRole("button", { name: "Admit to Ward 4" }).click();
    await page.getByRole("button", { name: "Request a transfer to Ward 7" }).click();
    await page.getByRole("button", { name: "Ward 7 confirms the move" }).click();
    await expect(field(page, "location")).toHaveText(
        "Ward 7, bed 5, Riverside Hospital (invented)",
    );
    await page.getByRole("button", { name: "Discharge home" }).click();
    await expect(field(page, "stage")).toHaveText("Discharged home with a result outstanding");
    await expect(field(page, "owner")).toHaveText("Cardiology registrar (invented)");
    await expect(field(page, "next")).toHaveText("Review the lipid result when it arrives");
});

test("an amended result after discharge keeps its follow-up owner, due time and outcome after a bulk review", async ({
    page,
}) => {
    const lipid = page.locator('[data-result="r2"]');
    await expect(lipid.locator(".pathway-amended")).toContainText(
        "was 3.1 mmol/L before a laboratory correction",
    );
    await page.getByRole("button", { name: "Mark all as reviewed" }).click();
    await expect(lipid.locator(".pathway-reviewed")).toHaveText(
        "Reviewed by Dr B Example (invented), 13 December 2026",
    );
    await expect(lipid.locator(".pathway-follow-up")).toHaveText(
        "Follow-up: Cardiology registrar (invented), due 16 December 2026. Outcome: Not yet: call the patient about starting a statin",
    );
});

test("the medicines reconciliation labels each source, and an omitted dose is not a stopped prescription", async ({
    page,
}) => {
    const table = page.getByRole("table", { name: "Medicines from three sources, each labelled" });
    await expect(table.getByRole("columnheader")).toHaveText([
        "Medicine",
        "Before admission (GP record)",
        "On the ward (inpatient chart)",
        "At discharge (discharge list)",
    ]);
    await expect(table.getByRole("row", { name: /Apixaban/ })).toContainText(
        "Prescription active. 9 December, 08:00 dose omitted",
    );
    await expect(table.getByRole("row", { name: /Ramipril/ })).toContainText("Stopped 8 December");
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
