import { expect, test } from "@playwright/test";

// The home page's tagline: user-centred, spelled for each English locale ("centered" in en-us only).
for (const [path, word] of [
    ["/en-us/", "user-centered"],
    ["/en-gb/", "user-centred"],
    ["/en-001/", "user-centred"],
]) {
    test(`${path} calls Lily a free open-source ${word} design system`, async ({ page }) => {
        await page.goto(path);
        const tagline = page.locator(".page-intro-tagline");
        await expect(tagline).toContainText(`free open-source ${word} design system`);
        await expect(page.locator('meta[name="description"]')).toHaveAttribute(
            "content",
            /free open-source/,
        );
    });
}

// cspell:ignore accessib barrierefrei
test("every translated home page drops the old wording", async ({ page }) => {
    for (const path of ["/fr-fr/", "/de-de/", "/es-001/", "/ja-jp/"]) {
        await page.goto(path);
        await expect(page.locator(".page-intro-tagline")).not.toContainText(
            /accessib|barrierefrei|アクセシブル/,
        );
    }
});
