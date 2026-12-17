import { test, expect, type Page } from "@playwright/test";

// Ported from the SvelteKit examples app's e2e/record-comparison.spec.ts (tasks.md P96-T42); the assertions are the same.
// Compare two versions of a record (tasks.md P96-T18, the Roadmaps tracker's "RecordComparison"): each field is a Diff of
// two labelled values; the sides sit side by side when there is room and stack when there is not, each value staying
// under its source's name; each radio is named by its source and the field and described by its value; a choice made
// with the keyboard survives a resize; an empty value, Welsh text and a structured value each read correctly.

async function open(page: Page) {
    await page.goto("/record-comparison");
    await page.waitForLoadState("networkidle");
}

const sides = (page: Page, field: string) =>
    page.getByRole("group", { name: field }).first().locator(".diff-side");

async function isStacked(page: Page) {
    const a = (await sides(page, "Title").nth(0).boundingBox())!;
    const b = (await sides(page, "Title").nth(1).boundingBox())!;
    return b.y >= a.y + a.height - 1;
}

test("each value sits under its source's name, side by side when wide and stacked when narrow", async ({
    page,
}) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await open(page);
    const [mine, theirs] = [sides(page, "Title").nth(0), sides(page, "Title").nth(1)];
    let a = (await mine.boundingBox())!;
    let b = (await theirs.boundingBox())!;
    expect(b.x).toBeGreaterThan(a.x + a.width - 1);
    expect(Math.abs(b.y - a.y)).toBeLessThan(2);

    await page.setViewportSize({ width: 320, height: 900 });
    a = (await mine.boundingBox())!;
    b = (await theirs.boundingBox())!;
    expect(b.y).toBeGreaterThanOrEqual(a.y + a.height - 1);
    // Reading order is label, value, label, value, whatever the layout.
    const text = await page.getByRole("group", { name: "Title" }).first().innerText();
    const order = [
        "Your version",
        "Online repeat prescriptions",
        "Published version",
        "Repeat prescriptions online",
    ].map((t) => text.indexOf(t));
    expect(order.every((at) => at >= 0)).toBe(true);
    expect([...order].sort((x, y) => x - y)).toEqual(order);
    // Nothing scrolls sideways at 320px.
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
        320,
    );
});

test("each radio is named by its source and the field, and described by its value", async ({
    page,
}) => {
    await open(page);
    const radio = page.getByRole("radio", { name: "Your version Title" });
    await expect(radio).toHaveCount(1);
    await expect(radio).toHaveAccessibleDescription("Online repeat prescriptions");
    await expect(
        page.getByRole("radio", { name: "Published version Summary in Welsh" }),
    ).toHaveAccessibleDescription("No value");
});

test("a choice made with the keyboard survives a resize, and focus stays on it", async ({
    page,
}) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await open(page);
    const mine = page.getByRole("radio", { name: "Your version Title" });
    const theirs = page.getByRole("radio", { name: "Published version Title" });
    await mine.focus();
    await page.keyboard.press("Space");
    await expect(mine).toBeChecked();
    await page.keyboard.press("ArrowDown");
    await expect(theirs).toBeChecked();
    await expect(theirs).toBeFocused();
    await expect(page.locator(".record-comparison-progress")).toHaveText("1 of 3 fields chosen.");

    // Wait until the layout has really changed (and two frames for anything that reacts to it), then check.
    const settled = async (stacked: boolean) => {
        await expect.poll(() => isStacked(page)).toBe(stacked);
        await page.evaluate(
            () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))),
        );
    };
    await page.setViewportSize({ width: 320, height: 900 });
    await settled(true);
    await expect(theirs).toBeChecked();
    await expect(theirs).toBeFocused();
    await page.setViewportSize({ width: 1280, height: 900 });
    await settled(false);
    await expect(theirs).toBeChecked();
    await expect(theirs).toBeFocused();

    await page.getByRole("button", { name: "Apply choices" }).click();
    await expect(page.locator(".record-comparison-applied")).toHaveAttribute(
        "data-applied",
        "title:theirs summary-cy:none tags:none",
    );
});

test("an empty value says so, Welsh keeps its language, and a structured value is a list", async ({
    page,
}) => {
    await open(page);
    const welsh = sides(page, "Summary in Welsh");
    await expect(welsh.nth(0).locator("dd")).toHaveAttribute("lang", "cy");
    await expect(welsh.nth(1).locator("dd")).toHaveText("No value");
    await expect(welsh.nth(1).locator("dd")).not.toHaveAttribute("lang", "cy");
    const tags = sides(page, "Tags");
    await expect(tags.nth(0).getByRole("listitem")).toHaveText([
        "Pharmacy",
        "NHS Wales App",
        "Prescriptions",
    ]);
    await expect(tags.nth(1).getByRole("listitem")).toHaveText(["Pharmacy", "Primary care"]);
});

test("a comparison without a choice has no radios", async ({ page }) => {
    await open(page);
    const plain = page.locator(".record-comparison").nth(1);
    await expect(plain.getByRole("radio")).toHaveCount(0);
    await expect(plain.getByRole("group", { name: "Title" })).toContainText("Published version");
});
