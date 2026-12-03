import { test, expect } from "@playwright/test";

// The observations chart, ported from the SvelteKit reference (e2e/healthcare-pages.spec.ts there). axe and the responsive sweep
// cover the page in e2e/accessibility.spec.ts and e2e/responsive.spec.ts.

test("the observations chart has one source: a new reading changes the headline, chart, table and score", async ({
    page,
}) => {
    await page.goto("/observations-chart");
    // The controls are enabled once the Blazor circuit is interactive.
    await expect(page.getByRole("button", { name: "Cancel" })).toBeEnabled();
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
    // The controls are enabled once the Blazor circuit is interactive.
    await expect(page.getByRole("button", { name: "Cancel" })).toBeEnabled();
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

test("P61-T3: a dictated reading is reviewed by keyboard, and only Confirm changes the chart, by one reading", async ({
    page,
}) => {
    await page.goto("/observations-chart");
    // The controls are enabled once the Blazor circuit is interactive.
    await expect(page.getByRole("button", { name: "Cancel" })).toBeEnabled();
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
    // The controls are enabled once the Blazor circuit is interactive.
    await expect(page.getByRole("button", { name: "Cancel" })).toBeEnabled();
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
