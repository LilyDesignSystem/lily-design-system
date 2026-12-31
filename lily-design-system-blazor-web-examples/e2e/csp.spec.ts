import { expect, test, type Page } from "@playwright/test";

// The Blazor helpers under a Content Security Policy with no 'unsafe-eval' (tasks.md P108-T1). They used to run their browser code
// through eval, which such a policy stops, and said nothing. The app's own start-up script is inline, so 'unsafe-inline' stays.
const POLICY =
    "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; connect-src 'self' ws: wss:; img-src 'self' data:";

async function openStrict(page: Page, path: string) {
    const refused: string[] = [];
    page.on("console", (message) => {
        if (/Content Security Policy|unsafe-eval/.test(message.text()))
            refused.push(message.text());
    });
    await page.route("**/*", async (route) => {
        if (route.request().resourceType() !== "document") return route.fallback();
        const response = await route.fetch();
        return route.fulfill({
            response,
            headers: { ...response.headers(), "content-security-policy": POLICY },
        });
    });
    await page.goto(path);
    return refused;
}

test("the policy is in force: eval is refused", async ({ page }) => {
    await openStrict(page, "/");
    // From a timer: what runs inside page.evaluate itself is let past the policy.
    const outcome = await page.evaluate(
        () =>
            new Promise((resolve) => {
                setTimeout(() => {
                    try {
                        (0, eval)("1");
                        resolve("ran");
                    } catch {
                        resolve("refused");
                    }
                });
            }),
    );
    expect(outcome).toBe("refused");
});

// The header's pickers: each sets an attribute on <html> and keeps the choice.
for (const { picker, option, attribute, value } of [
    { picker: "theme-picker", option: "Dark", attribute: "data-theme", value: "dark" },
    { picker: "text-size-picker", option: "Large", attribute: "data-text-size", value: "large" },
    { picker: "locale-picker", option: "العربية", attribute: "dir", value: "rtl" },
]) {
    test(`the ${picker} applies a choice and keeps it`, async ({ page }) => {
        const refused = await openStrict(page, "/");
        const button = page.locator(`.${picker}-button`);
        await expect(async () => {
            await button.click();
            await expect(button).toHaveAttribute("aria-expanded", "true", { timeout: 1000 });
        }).toPass({ timeout: 15_000 });
        await page
            .locator(`.${picker}-option`)
            .filter({ hasText: new RegExp(`^\\s*${option}`) })
            .first()
            .click();
        await expect(page.locator("html")).toHaveAttribute(attribute, value);
        await page.reload();
        await expect(page.locator("html")).toHaveAttribute(attribute, value);
        expect(refused).toEqual([]);
    });
}
