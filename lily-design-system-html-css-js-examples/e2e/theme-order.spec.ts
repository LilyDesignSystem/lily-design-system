import { test, expect, type Page } from "@playwright/test";

// P85-T1: a theme named by data-theme wins whatever order the stylesheets load in. Before, every theme's tokens matched
// plain :root, so with NHS Wales DHCW Light and Dark both loaded the last one won for every data-theme (reported by the
// Roadmaps team). The tokens are now in two cascade layers: lily-theme-default (:root) and lily-theme-selected.
const LIGHT = "united-kingdom-national-health-service-wales-dhcw-design-system";
const DARK = "united-kingdom-national-health-service-wales-dhcw-design-system-dark";

async function loadThemes(page: Page, slugs: string[]): Promise<void> {
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await page.evaluate(async (slugs) => {
        document.documentElement.removeAttribute("data-theme");
        for (const link of document.querySelectorAll('link[rel="stylesheet"], style'))
            link.remove();
        await Promise.all(
            slugs.map(
                (slug) =>
                    new Promise<void>((resolve, reject) => {
                        const link = document.createElement("link");
                        link.rel = "stylesheet";
                        link.href = `/themes/${slug}.css`;
                        link.onload = () => resolve();
                        link.onerror = () => reject(new Error(slug));
                        document.head.append(link);
                    }),
            ),
        );
    }, slugs);
}

async function scheme(page: Page, theme: string | null): Promise<{ scheme: string; base: string }> {
    return page.evaluate((theme) => {
        const root = document.documentElement;
        if (theme === null) root.removeAttribute("data-theme");
        else root.setAttribute("data-theme", theme);
        const style = getComputedStyle(root);
        return {
            scheme: style.colorScheme,
            base: style.getPropertyValue("--color-base-100").trim(),
        };
    }, theme);
}

for (const order of [
    [LIGHT, DARK],
    [DARK, LIGHT],
]) {
    test(`data-theme picks the theme with ${order[0] === LIGHT ? "Light then Dark" : "Dark then Light"} loaded`, async ({
        page,
    }) => {
        await loadThemes(page, order);
        const light = await scheme(page, LIGHT);
        const dark = await scheme(page, DARK);
        expect(light.scheme).toBe("light");
        expect(dark.scheme).toBe("dark");
        expect(light.base).not.toBe(dark.base);
        // Back to Light: the explicit choice wins again, whichever loaded last.
        expect(await scheme(page, LIGHT)).toEqual(light);
        // With no data-theme, the theme loaded last applies, as before.
        const none = await scheme(page, null);
        expect(none).toEqual(order[1] === LIGHT ? light : dark);
    });
}

test("one stylesheet swapped: the old theme stays until the new one loads", async ({ page }) => {
    await loadThemes(page, [LIGHT]);
    // The theme-picker sets data-theme as it swaps the link's href; the old tokens must not vanish meanwhile.
    expect((await scheme(page, DARK)).scheme).toBe("light");
});

test("unlayered consumer CSS still wins over a selected theme", async ({ page }) => {
    await loadThemes(page, [LIGHT, DARK]);
    await page.addStyleTag({ content: ":root { --color-base-100: rgb(1, 2, 3); }" });
    expect((await scheme(page, DARK)).base).toBe("rgb(1, 2, 3)");
});
