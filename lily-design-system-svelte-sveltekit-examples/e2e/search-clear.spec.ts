import { test, expect, type Page } from "@playwright/test";

// A search field's clear button in a dialog (tasks.md P93-T6): one clear button, in the page's language, shown while
// there is text; the browser's own clear icon hidden by the theme; focus back in the field after clearing; ticks kept
// while a search hides them; English and Welsh; a disabled field shows no clear button.

async function openDialog(page: Page, lang: "English" | "Cymraeg" = "English", searchOff = false) {
    await page.goto("/search-clear");
    await page.waitForLoadState("networkidle");
    await page.getByRole("radio", { name: lang }).check();
    if (searchOff) await page.getByRole("checkbox", { name: "Turn searching off" }).check();
    await page.getByRole("button", { name: "Choose medicines" }).click();
    const dialog = page.locator("dialog");
    await expect(dialog).toHaveJSProperty("open", true);
    return dialog;
}

test("the clear button shows with text, clears, and puts focus back in the field", async ({
    page,
}) => {
    const dialog = await openDialog(page);
    const field = dialog.getByRole("searchbox", { name: "Search medicines" });
    const clear = dialog.getByRole("button", { name: "Clear search" });
    await expect(clear).toHaveCount(0);
    await field.fill("ib");
    await expect(clear).toBeVisible();
    await clear.click();
    await expect(field).toHaveValue("");
    await expect(field).toBeFocused();
    await expect(clear).toHaveCount(0);
    await expect(dialog).toHaveJSProperty("open", true);
});

test("there is one clear button: the browser's own icon is hidden", async ({
    page,
    browserName,
}) => {
    test.skip(browserName === "firefox", "Firefox draws no clear icon of its own");
    const dialog = await openDialog(page);
    const field = dialog.getByRole("searchbox", { name: "Search medicines" });
    await field.fill("ib");
    // getComputedStyle cannot read ::-webkit-search-cancel-button in WebKit, so compare pictures: without the
    // attribute the browser draws its icon, so the field looks different. Each picture is taken with transitions finished:
    // the focus ring's was still running in the first one, so the last never matched it (tasks.md P99-T3).
    const picture = () => field.screenshot({ animations: "disabled" });
    const own = await picture();
    await field.evaluate((input) => input.removeAttribute("data-lily-own-clear"));
    const native = await picture();
    expect(own.equals(native)).toBe(false);
    await field.evaluate((input) => input.setAttribute("data-lily-own-clear", ""));
    expect((await picture()).equals(own)).toBe(true);
});

test("a medicine ticked before a search stays ticked while the search hides it", async ({
    page,
}) => {
    const dialog = await openDialog(page);
    await dialog.getByRole("checkbox", { name: "Aspirin" }).check();
    const field = dialog.getByRole("searchbox", { name: "Search medicines" });
    await field.fill("ibu");
    await expect(dialog.getByRole("checkbox", { name: "Aspirin" })).toBeHidden();
    await dialog.getByRole("checkbox", { name: "Ibuprofen" }).check();
    await expect(dialog.getByRole("status")).toHaveText("Chosen: Aspirin, Ibuprofen");
    await dialog.getByRole("button", { name: "Clear search" }).click();
    await expect(dialog.getByRole("checkbox", { name: "Aspirin" })).toBeChecked();
    await expect(dialog.getByRole("checkbox", { name: "Ibuprofen" })).toBeChecked();
});

test("Escape clears the text first, then closes the dialog", async ({ page }) => {
    const dialog = await openDialog(page);
    const field = dialog.getByRole("searchbox", { name: "Search medicines" });
    await field.fill("para");
    await page.keyboard.press("Escape");
    await expect(field).toHaveValue("");
    await expect(dialog).toHaveJSProperty("open", true);
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(page.getByRole("button", { name: "Choose medicines" })).toBeFocused();
});

test("in Welsh, the field, the clear button and the dialog are Welsh", async ({ page }) => {
    const dialog = await openDialog(page, "Cymraeg");
    await expect(dialog).toHaveAttribute("lang", "cy");
    const field = dialog.getByRole("searchbox", { name: "Chwilio meddyginiaethau" });
    await field.fill("asp");
    const clear = dialog.getByRole("button", { name: "Clirio'r chwilio" });
    await expect(clear).toBeVisible();
    await clear.click();
    await expect(field).toBeFocused();
});

test("a disabled field shows no clear button", async ({ page }) => {
    const dialog = await openDialog(page, "English", true);
    const field = dialog.getByRole("searchbox", { name: "Search medicines" });
    await expect(field).toBeDisabled();
    await expect(dialog.getByRole("button", { name: "Clear search" })).toHaveCount(0);
});

test("no wrapped or clipped controls at 320px", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    const dialog = await openDialog(page, "Cymraeg");
    await dialog.getByRole("searchbox").fill("o");
    const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(overflow).toBe(false);
});
