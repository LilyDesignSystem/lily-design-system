import { expect, test } from "@playwright/test";

// The record editor's surface in real engines: jsdom has no modal <dialog>, no inert page and no Escape-to-cancel.
test.beforeEach(async ({ page }) => {
    await page.goto("/");
    // By keyboard: WebKit does not focus a clicked button, and keyboard users are the case to prove.
    await page.getByRole("button", { name: "Edit" }).focus();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("dialog", { name: "Edit roadmap" })).toBeVisible();
});

test("opens modally with focus on the first field; the page behind is inert", async ({ page }) => {
    await expect(page.getByRole("textbox", { name: "Title" })).toBeFocused();
    // An outside click reaches nothing: the backdrop covers the page and there is no light dismiss.
    await page.mouse.click(5, 5);
    await expect(page.getByRole("dialog", { name: "Edit roadmap" })).toBeVisible();
    await expect(page.locator("#log")).toHaveText("");
    // Tab cycles inside the dialog, never reaching the page's buttons.
    for (let i = 0; i < 12; i++) {
        await page.keyboard.press("Tab");
        const inside = await page.evaluate(() =>
            Boolean(document.activeElement?.closest("dialog")),
        );
        const outsideFocused = await page.evaluate(() => document.activeElement?.id === "outside");
        expect(outsideFocused).toBe(false);
        if (!inside) {
            // Some engines pass through the browser chrome between cycles; never the page.
            const id = await page.evaluate(() => document.activeElement?.id ?? "");
            expect(["opener", "outside"]).not.toContain(id);
        }
    }
});

test("Escape requests closing with its reason, and focus returns to the opener", async ({
    page,
}) => {
    await page.keyboard.press("Escape");
    await expect(page.locator("#log")).toHaveText("request:escape");
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Edit" })).toBeFocused();
});

test("a nested widget's Escape is its own: the dialog stays open", async ({ page }) => {
    await page.getByRole("textbox", { name: "Nested widget" }).focus();
    await page.keyboard.press("Escape");
    await expect(page.locator("#log")).toHaveText("nested-escape");
    await expect(page.getByRole("dialog", { name: "Edit roadmap" })).toBeVisible();
});

test("busy: Escape and Close do nothing, and focus stays on the pressed button", async ({
    page,
}) => {
    await page.getByRole("button", { name: "Toggle busy" }).focus();
    await page.keyboard.press("Enter");
    // Shown before the next key: Angular draws a change a frame later.
    await expect(page.getByRole("dialog")).toHaveAttribute("aria-busy", "true");
    await page.keyboard.press("Escape");
    // aria-disabled, not disabled: the buttons keep focus, and pressing them does nothing.
    const done = page.getByRole("button", { name: "Done" });
    await done.focus();
    await page.keyboard.press("Enter");
    await expect(done).toBeFocused();
    const close = page.getByRole("button", { name: "Close" });
    await close.focus();
    await page.keyboard.press("Enter");
    await close.click({ force: true });
    await expect(page.getByRole("dialog", { name: "Edit roadmap" })).toBeVisible();
    await expect(page.locator("#log")).toHaveText("");
});

test("switching width keeps the typed text and the focus", async ({ page }) => {
    const title = page.getByRole("textbox", { name: "Title" });
    await title.fill("Records and more");
    await page.getByRole("button", { name: "Switch width" }).focus();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("dialog")).toHaveAttribute("data-placement", "side");
    await expect(page.getByRole("button", { name: "Switch width" })).toBeFocused();
    await expect(title).toHaveValue("Records and more");
});

test("Done returns only what changed and closes; an invalid Done keeps it open on the field", async ({
    page,
}) => {
    const title = page.getByRole("textbox", { name: "Title" });
    await title.fill("");
    await page.getByRole("button", { name: "Done" }).click();
    await expect(title).toBeFocused();
    await expect(title).toHaveAttribute("aria-invalid", "true");
    await expect(page.getByRole("dialog", { name: "Edit roadmap" })).toBeVisible();
    await title.fill("Records 2");
    await title.press("Enter");
    await expect(page.locator("#log")).toHaveText('done:{"title":"Records 2"}');
    await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("when the opener is gone, focus goes to the fallback", async ({ page }) => {
    await page.getByRole("button", { name: "Remove opener" }).focus();
    await page.keyboard.press("Enter");
    await expect(page.locator("#opener")).toHaveCount(0);
    await page.getByRole("button", { name: "Close" }).focus();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("heading", { name: "Roadmap", exact: true })).toBeFocused();
});
