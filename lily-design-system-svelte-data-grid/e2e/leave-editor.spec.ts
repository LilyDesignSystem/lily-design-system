import { test, expect, type Page } from "@playwright/test";

// tasks.md P89-T1f (§8.176, §8.177) in a real browser: what ends an edit keeps its click and its focus. The press is held,
// as a hand holds it, because the fault was in what happened between the press and the release.

const cell = (page: Page, name: string) =>
    page.getByRole("row", { name: new RegExp(name) }).locator('[data-col="2"]');
const editor = (page: Page) => page.getByRole("spinbutton", { name: "Dose" });

test.beforeEach(async ({ page }) => {
    await page.goto("/?leave-editor");
    await cell(page, "Ann").dblclick();
    await editor(page).fill("9");
});

test("a held press on another row's checkbox selects that row, though the save moves it", async ({
    page,
}) => {
    const box = (await page.getByRole("checkbox", { name: "Select Cy" }).boundingBox())!;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await page.waitForTimeout(120);
    await expect(page.locator("#calls")).toHaveText("0");
    await page.mouse.up();
    await expect(page.locator("#calls")).toHaveText("1");
    await expect(page.locator(".data-table-body [data-col='1']")).toHaveText(["Bo", "Cy", "Ann"]);
    await expect(page.getByRole("checkbox", { name: "Select Cy" })).toBeChecked();
    await expect(page.locator(".data-table-body input:checked")).toHaveCount(1);
});

test("a click on another field of the page saves, and what is typed next goes into that field", async ({
    page,
}) => {
    const search = page.getByRole("searchbox", { name: "Search" });
    await search.click();
    await expect(page.locator("#calls")).toHaveText("1");
    await page.keyboard.type("abc");
    await expect(search).toHaveValue("abc");
});

test("Enter keeps the focus on the record, in its new place", async ({ page }) => {
    await page.keyboard.press("Enter");
    await expect(page.locator(".data-table-body [data-col='1']")).toHaveText(["Bo", "Cy", "Ann"]);
    await expect(cell(page, "Ann")).toBeFocused();
});
