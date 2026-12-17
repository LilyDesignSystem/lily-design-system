import { test, expect, type Page } from "@playwright/test";

// Ported from the SvelteKit examples app's e2e/outline-editor.spec.ts (tasks.md P96-T42); the assertions are the same.
// An outline editor trial (tasks.md P96-T16, the Roadmaps tracker's "OutlineEditor"): rows with stable ids and depth, the
// caller accepts each request or refuses it with a reason; the row is followed by id after a move; a parent moves with
// its children; removal with Undo; in English and Welsh.

const words = {
    en: {
        outline: "Details",
        indent2: "Indent detail 2",
        indent1: "Indent detail 1",
        outdent1: "Outdent detail 1",
        down1: "Move detail 1 down",
        up4: "Move detail 4 up",
        remove1: "Remove detail 1",
        noParent:
            "This detail cannot be indented: there is no detail above it at its level to go under.",
        top: "This detail is already at the top level.",
        moved: "Moved.",
        removed:
            'Removed "Pharmacies receive prescriptions electronically" and 2 details under it.',
        undo: "Undo removal",
        putBack: 'Put back "Pharmacies receive prescriptions electronically".',
        field1: "Detail 1, level 1",
        field2: "Detail 2, level 2",
    },
    cy: {
        outline: "Manylion",
        indent2: "Mewnoli manylyn 2",
        indent1: "Mewnoli manylyn 1",
        outdent1: "Allanoli manylyn 1",
        down1: "Symud manylyn 1 i lawr",
        up4: "Symud manylyn 4 i fyny",
        remove1: "Dileu manylyn 1",
        noParent:
            "Ni ellir mewnoli'r manylyn hwn: nid oes manylyn uwch ei ben ar ei lefel i fynd oddi tano.",
        top: "Mae'r manylyn hwn eisoes ar y lefel uchaf.",
        moved: "Wedi symud.",
        removed:
            'Wedi dileu "Pharmacies receive prescriptions electronically" a\'r 2 manylyn oddi tano.',
        undo: "Dadwneud y dileu",
        putBack: 'Wedi rhoi "Pharmacies receive prescriptions electronically" yn ôl.',
        field1: "Manylyn 1, lefel 1",
        field2: "Manylyn 2, lefel 2",
    },
};

const values = (page: Page) =>
    page
        .locator(".outline-editor textarea")
        .evaluateAll((fields) => fields.map((f) => (f as HTMLTextAreaElement).value));

async function open(page: Page, language: "en" | "cy") {
    await page.goto("/outline-editor");
    await page.waitForLoadState("networkidle");
    if (language === "cy") await page.getByLabel("Language").selectOption("cy");
    return page.getByRole("group", { name: words[language].outline });
}

for (const language of ["en", "cy"] as const) {
    const w = words[language];

    test(`${language}: a refused action says why and keeps focus; nothing changes`, async ({
        page,
    }) => {
        const outline = await open(page, language);
        const indent = outline.getByRole("button", { name: w.indent1 });
        await expect(indent).toHaveAttribute("aria-disabled", "true");
        // Refused, but still focusable and pressable: the press says why.
        await indent.focus();
        await page.keyboard.press("Enter");
        await expect(indent).toBeFocused();
        await expect(outline.getByRole("status")).toHaveText(w.noParent);
        await expect(outline.getByRole("listitem")).toHaveCount(4);
        const outdent = outline.getByRole("button", { name: w.outdent1 });
        await outdent.focus();
        await page.keyboard.press("Enter");
        await expect(outline.getByRole("status")).toHaveText(w.top);
        await expect(outdent).toBeFocused();
    });

    test(`${language}: a parent moves with its children, and focus follows the row by id`, async ({
        page,
    }) => {
        const outline = await open(page, language);
        // Detail 1 has two children; moving it down puts all three after detail 4.
        await outline.getByRole("button", { name: w.down1 }).click();
        await expect(outline.getByRole("status")).toHaveText(w.moved);
        expect(await values(page)).toEqual([
            "People choose their pharmacy",
            "Pharmacies receive prescriptions electronically",
            "From GP practices",
            "From out-of-hours services",
        ]);
        // The same button on the same row, which is now detail 2.
        const moved = page.locator(
            '[data-row-id="d1"] > .outline-editor-actions [data-action="down"]',
        );
        await expect(moved).toBeFocused();
        await expect(moved).toHaveAccessibleName(
            language === "en" ? "Move detail 2 down" : "Symud manylyn 2 i lawr",
        );
        // Its children are still nested under it.
        await expect(page.locator('[data-row-id="d1"] [data-row-id="d2"]')).toHaveCount(1);
    });

    test(`${language}: removing a parent removes its branch, and Undo puts it back`, async ({
        page,
    }) => {
        const outline = await open(page, language);
        await outline.getByRole("button", { name: w.remove1 }).click();
        await expect(outline.getByRole("status")).toHaveText(w.removed);
        expect(await values(page)).toEqual(["People choose their pharmacy"]);
        // Focus goes to the line now in its place.
        await expect(outline.getByRole("textbox", { name: w.field1 })).toBeFocused();
        await page.getByRole("button", { name: w.undo }).click();
        await expect(outline.getByRole("textbox")).toHaveCount(4);
        await expect(outline.getByRole("status")).toHaveText(w.putBack);
        await expect(outline.getByRole("textbox", { name: w.field1 })).toBeFocused();
        await expect(outline.getByRole("textbox", { name: w.field1 })).toHaveValue(
            "Pharmacies receive prescriptions electronically",
        );
    });
}

test("indenting and outdenting follow the row, and the depth limit is refused with a reason", async ({
    page,
}) => {
    const outline = await open(page, "en");
    const button = (id: string, action: string) =>
        page.locator(`[data-row-id="${id}"] > .outline-editor-actions [data-action="${action}"]`);
    // Detail 3 goes under detail 2, and focus follows it.
    await outline.getByRole("button", { name: "Indent detail 3" }).click();
    await expect(button("d3", "indent")).toBeFocused();
    await expect(page.locator('[data-row-id="d2"] [data-row-id="d3"]')).toHaveCount(1);
    await expect(page.locator('[data-row-id="d3"]')).toHaveAttribute("data-depth", "2");
    // Now first under detail 2, it has nothing at its level to go under.
    await page.keyboard.press("Enter");
    await expect(outline.getByRole("status")).toHaveText(
        "This detail cannot be indented: there is no detail above it at its level to go under.",
    );
    // Detail 4 goes in twice, to sit beside detail 3; a third level is the limit.
    await button("d4", "indent").click();
    await expect(button("d4", "indent")).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page.locator('[data-row-id="d4"]')).toHaveAttribute("data-depth", "2");
    await expect(button("d4", "indent")).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(outline.getByRole("status")).toHaveText(
        "This detail cannot be indented: details go three levels deep at most.",
    );
    await expect(button("d4", "indent")).toBeFocused();
    await expect(page.locator('[data-row-id="d4"]')).toHaveAttribute("data-depth", "2");
    await button("d4", "outdent").click();
    await expect(page.locator('[data-row-id="d4"]')).toHaveAttribute("data-depth", "1");
    await expect(button("d4", "outdent")).toBeFocused();
});

test("typing keeps the caret where it is, as the line grows", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    const outline = await open(page, "en");
    const field = outline.getByRole("textbox", { name: "Detail 2, level 2" });
    await field.click();
    // Put the caret after "From " and type a long phrase that wraps the line.
    await field.evaluate((f: HTMLTextAreaElement) => f.setSelectionRange(5, 5));
    const before = await field.evaluate((f) => f.getBoundingClientRect().height);
    await page.keyboard.type("all of the general practices in every health board, and ");
    await expect(field).toHaveValue(
        "From all of the general practices in every health board, and GP practices",
    );
    expect(await field.evaluate((f: HTMLTextAreaElement) => f.selectionStart)).toBe(61);
    const after = await field.evaluate((f) => f.getBoundingClientRect().height);
    expect(after).toBeGreaterThan(before);
});
