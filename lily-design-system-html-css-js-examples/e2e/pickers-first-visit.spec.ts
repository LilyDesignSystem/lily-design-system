import { expect, test } from "@playwright/test";

// tasks.md P48-T14b: every picker in the header stores nothing on a first visit, until the person chooses, as the theme
// picker already did (theme-cookie.spec.ts). This app's pickers are built from the HTML catalog by bin/sync, so it shows
// the change before a release.
const pickerKeys = () =>
    Object.keys(localStorage)
        .filter((key) => key.startsWith("lily-"))
        .sort();

test("a first visit stores no picker's value, and a choice stores only that one", async ({
    page,
}) => {
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    // Each picker applied its starting value, and none of them stored it.
    await expect(page.locator("html")).toHaveAttribute("data-text-size", "medium");
    await expect(page.locator("html")).toHaveAttribute("lang", "en-GB");
    expect(await page.evaluate(pickerKeys)).toEqual([]);

    await page.locator(".text-size-picker-button").first().click();
    await page.locator(".text-size-picker-option", { hasText: "Large" }).first().click();
    await expect(page.locator("html")).toHaveAttribute("data-text-size", "large");
    expect(await page.evaluate(pickerKeys)).toEqual(["lily-text-size"]);

    // A return visit restores the choice and still stores nothing else.
    await page.reload();
    await page.waitForLoadState("networkidle");
    await expect(page.locator("html")).toHaveAttribute("data-text-size", "large");
    expect(await page.evaluate(pickerKeys)).toEqual(["lily-text-size"]);
});
