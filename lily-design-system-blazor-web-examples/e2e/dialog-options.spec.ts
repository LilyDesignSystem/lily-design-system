import { test, expect, type Locator, type Page } from "@playwright/test";

// CloseOnBackdrop, InitialFocus and ReturnFocus on /demos/dialog-options, in a real browser (tasks.md P85-T16):
// Drawer.razor.js decides what a press outside means by the dialog's box, which only a browser has.

const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });
const dialog = (page: Page, name: string) => page.getByRole("dialog", { name, exact: true });

// The corner of the window is the backdrop: a modal dialog sits away from it.
const pressBackdrop = (page: Page) => page.mouse.click(5, 5);

// Opened by keyboard: Safari does not focus a button it is clicked on, so after a click there the script has no opener
// to remember (tasks.md P85-T36).
async function open(page: Page, opener: string, name: string): Promise<Locator> {
    await button(page, opener).focus();
    await page.keyboard.press("Enter");
    const box = dialog(page, name);
    await expect(box).toBeVisible();
    // Modal, so the module has run and its listeners are on.
    await expect.poll(() => box.evaluate((el) => el.matches(":modal"))).toBe(true);
    return box;
}

test.beforeEach(async ({ page }) => {
    await page.goto("/demos/dialog-options");
    // Interactive once the circuit is up: hydrating replaces the prerendered DOM, so press again until it opens.
    await expect(async () => {
        await button(page, "Open a plain dialog").click();
        await expect(dialog(page, "Plain")).toBeVisible({ timeout: 500 });
    }).toPass({ timeout: 30_000 });
    await button(page, "Close the plain dialog").click();
    await expect(dialog(page, "Plain")).toHaveCount(0);
});

for (const [opener, name] of [
    ["Open a dialog that closes on its backdrop", "Closes on its backdrop"],
    ["Open a drawer that closes on its backdrop", "Filters"],
]) {
    test(`a press on the backdrop closes "${name}" and focus returns to its opener`, async ({
        page,
    }) => {
        const box = await open(page, opener, name);
        await box.locator("p").first().click();
        await expect(box).toBeVisible();
        await pressBackdrop(page);
        await expect(box).toHaveCount(0);
        await expect(button(page, opener)).toBeFocused();
    });
}

test("a selection dragged out of the dialog does not close it", async ({ page }) => {
    const box = await open(
        page,
        "Open a dialog that closes on its backdrop",
        "Closes on its backdrop",
    );
    const inside = (await box.locator("p").first().boundingBox())!;
    await page.mouse.move(inside.x + 2, inside.y + inside.height / 2);
    await page.mouse.down();
    await page.mouse.move(5, 5);
    await page.mouse.up();
    // A following press inside proves the circuit has handled what came before.
    await box.getByRole("textbox", { name: "Note" }).fill("still here");
    await expect(box).toBeVisible();
    await pressBackdrop(page);
    await expect(box).toHaveCount(0);
});

for (const [opener, name, close] of [
    ["Open a plain dialog", "Plain", "Close the plain dialog"],
    ["Open a mandatory dialog", "Mandatory", "I understand"],
]) {
    test(`a press on the backdrop leaves "${name}" open`, async ({ page }) => {
        const box = await open(page, opener, name);
        await pressBackdrop(page);
        await expect(box).toBeVisible();
        await button(page, close).click();
        await expect(box).toHaveCount(0);
    });
}

test("InitialFocus takes focus on opening, and ReturnFocus gets it once the opener has gone", async ({
    page,
}) => {
    const box = await open(page, "Delete the first note", "Delete the note");
    await expect(button(page, "Keep")).toBeFocused();
    await button(page, "Delete").click();
    await expect(box).toHaveCount(0);
    await expect(button(page, "Delete the first note")).toHaveCount(0);
    await expect(button(page, "Add a note")).toBeFocused();
});

test("after a click, focus returns to the opener", async ({ page, browserName }) => {
    test.skip(browserName === "webkit", "Safari does not focus a clicked button: tasks.md P85-T36");
    await button(page, "Open a dialog that closes on its backdrop").click();
    const box = dialog(page, "Closes on its backdrop");
    await expect.poll(() => box.evaluate((el) => el.matches(":modal"))).toBe(true);
    await pressBackdrop(page);
    await expect(box).toHaveCount(0);
    await expect(button(page, "Open a dialog that closes on its backdrop")).toBeFocused();
});
