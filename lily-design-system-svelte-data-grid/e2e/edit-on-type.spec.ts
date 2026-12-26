import { test, expect } from "@playwright/test";

// tasks.md P80-T3 in a real browser: on a column with editOnType, a typed letter opens the editor with that letter,
// the rest of the typing follows it, and Enter reports the value once; composed text (an input method's commit,
// inserted as text with no key events) lands in the editor once.

test.beforeEach(async ({ page }) => {
    await page.goto("/?edit-on-type");
    await expect(page.locator(".data-table-body tr")).toHaveCount(2);
});

const nameCell = (page: import("@playwright/test").Page) =>
    page.locator(".data-table-body tr").first().locator(".data-table-td").first();

test("typing on a cell edits it, and the value arrives once", async ({ page }) => {
    await nameCell(page).focus();
    await page.keyboard.type("Bea");
    const input = page.getByRole("textbox", { name: "Name" });
    await expect(input).toBeFocused();
    await expect(input).toHaveValue("Bea");
    await page.keyboard.press("Enter");
    await expect(page.locator("#edits li")).toHaveText(["Bea"]);
    await expect(nameCell(page)).toHaveText("Bea");
});

test("composed text lands in the editor once", async ({ page }) => {
    await nameCell(page).focus();
    // An input method's first key arrives as "Process": the grid opens the editor empty and leaves the key alone.
    await nameCell(page).dispatchEvent("keydown", {
        key: "Process",
        bubbles: true,
        cancelable: true,
    });
    const input = page.getByRole("textbox", { name: "Name" });
    await expect(input).toBeFocused();
    await expect(input).toHaveValue("");
    await page.keyboard.insertText("田中");
    await expect(input).toHaveValue("田中");
    await page.keyboard.press("Enter");
    await expect(page.locator("#edits li")).toHaveText(["田中"]);
});

test("an open number keeps its decimal sign and input type through locale changes", async ({
    page,
}) => {
    const dose = page.locator(".data-table-body tr").first().locator(".data-table-td").last();
    const editor = page.getByRole("textbox", { name: "Dose" });
    await dose.press("F2");
    await expect(editor).toHaveValue("1,234");
    // A prop change without moving focus, as when the application changes language.
    await page.getByLabel("Locale").selectOption("");
    await expect(editor).toBeFocused();
    await expect(editor).toHaveValue("1,234");
    await page.getByLabel("Locale").selectOption("en");
    await editor.press("Enter");
    await expect(dose).toBeFocused();
    await expect(page.locator("#edits li")).toHaveCount(0);
    await dose.press("F2");
    await expect(editor).toHaveValue("1.234");
    await editor.press("Escape");
});

test("blur keeps a bad number for correction without adding a step to undo", async ({ page }) => {
    const dose = page.locator(".data-table-body tr").last().locator(".data-table-td").last();
    const edits = page.locator("#edits li");
    const editor = page.getByRole("textbox", { name: "Dose" });
    await dose.press("F2");
    await expect(editor).toHaveValue("1.234e-7");
    await editor.press("Enter");
    await expect(dose).toBeFocused();
    await expect(edits).toHaveCount(0);
    await dose.press("F2");
    await editor.fill("oops");
    await editor.blur();
    await expect(editor).toHaveAttribute("aria-invalid", "true");
    await expect(editor).toHaveAccessibleDescription("Dose is invalid");
    await expect(page.locator(".data-grid-status")).toHaveText("Dose is invalid");
    await expect(editor).toHaveValue("oops");
    await expect(edits).toHaveCount(0);
    await editor.fill("2,5");
    await editor.press("Enter");
    await expect(edits).toHaveText(["2.5"]);
    await dose.press("Control+z");
    await expect(edits).toHaveText(["2.5", "1.234e-7"]);
    await dose.press("Control+z");
    await expect(edits).toHaveCount(2);
});

for (const update of ["refresh", "lock"]) {
    test(`a server ${update} stops the open edit without creating undo history`, async ({
        page,
    }) => {
        const dose = page.locator(".data-table-body tr").first().locator(".data-table-td").last();
        const editor = page.getByRole("textbox", { name: "Dose" });
        const edits = page.locator("#edits li");
        await dose.press("F2");
        await editor.fill("2,5");
        await page.getByLabel("Server update").selectOption(update);
        await expect(editor).toBeFocused();
        if (update === "lock") await editor.press("Enter");
        else await editor.blur();
        await expect(editor).toHaveCount(0);
        // Enter gives the focus to the cell; an editor that was left does not take it back (§8.176).
        if (update === "lock") await expect(dose).toBeFocused();
        else await expect(dose).not.toBeFocused();
        await expect(page.locator(".data-grid-status")).toHaveText(
            update === "lock" ? "Dose edit cancelled" : "Dose changed elsewhere",
        );
        await expect(edits).toHaveCount(0);
        await dose.press("Control+z");
        await expect(edits).toHaveCount(0);
        await dose.press("F2");
        if (update === "lock") await expect(editor).toHaveCount(0);
        else await expect(editor).toHaveValue("9");
    });
}

test("column resize stops on capture loss and accepts another drag and keyboard input", async ({
    page,
}) => {
    const handle = page.getByRole("separator", { name: "Resize Ward" });
    // Give the headless separator a hit area for real mouse events.
    await page.addStyleTag({
        content: ".data-grid-resize-handle { display: inline-block; width: 16px; height: 20px; }",
    });
    await handle.evaluate((el) =>
        el.addEventListener("gotpointercapture", (event) => {
            el.setAttribute("data-captured", String((event as PointerEvent).pointerId));
        }),
    );
    const box = (await handle.boundingBox())!;
    const x = Math.ceil(box.x) + 4;
    const y = Math.ceil(box.y) + 4;
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x + 30, y);
    await expect(handle).toHaveAttribute("aria-valuenow", "150");
    await expect(handle).toHaveAttribute("data-captured", /\d+/);
    await handle.evaluate((el) =>
        el.releasePointerCapture(Number(el.getAttribute("data-captured"))),
    );
    await page.mouse.move(x + 60, y);
    await page.mouse.move(x + 70, y);
    await page.mouse.up();
    await expect(handle).toHaveAttribute("aria-valuenow", "150");

    const next = (await handle.boundingBox())!;
    const start = Math.ceil(next.x) + 4;
    await page.mouse.move(start, y);
    await page.mouse.down();
    await page.mouse.move(start - 20, y);
    await page.mouse.up();
    await expect(handle).toHaveAttribute("aria-valuenow", "130");
    await handle.press("ArrowRight");
    await expect(handle).toHaveAttribute("aria-valuenow", "146");
});

test("RTL resize follows the visible edge for mouse and keyboard", async ({ page }) => {
    const handle = page.getByRole("separator", { name: "Resize Ward" });
    // Exercise inherited CSS direction without an explicit dir on the handle.
    await page.addStyleTag({
        content: `
            .data-grid { direction: rtl; }
            .data-grid-resize-handle { display: inline-block; width: 24px; height: 24px; }
        `,
    });
    const box = (await handle.boundingBox())!;
    const x = Math.ceil(box.x) + 8;
    const y = Math.ceil(box.y) + 8;
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x - 40, y);
    await page.mouse.up();
    await expect(handle).toHaveAttribute("aria-valuenow", "160");
    await handle.press("ArrowLeft");
    await expect(handle).toHaveAttribute("aria-valuenow", "176");
    await handle.press("ArrowRight");
    await expect(handle).toHaveAttribute("aria-valuenow", "160");
    await expect(handle).toBeFocused();
});
