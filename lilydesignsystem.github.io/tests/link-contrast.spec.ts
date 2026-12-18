import { expect, test } from "@playwright/test";
import { THEMES } from "../src/lib/themes";

// Reported by a user, 2026-12-18: the home page's footer links were 3.39:1 in NHS Wales DHCW Dark. The site painted text with
// --color-primary, a fill colour, which is under 4.5:1 in 26 of the 74 themes; --lily-link is the theme's link colour.
// Every visible text link and heading on the page, in every theme, is at least 4.5:1 (WCAG 1.4.3), and so is a hovered link.
for (const path of [
    "/",
    "/components/button",
    "/examples/epic-emr-patient-surgical-specialty",
    "/examples/epic-emr-patient-summary-overview-vital-signs",
    "/examples/welsh-clinical-portal",
]) {
    test(`links and headings on ${path} are readable in every theme`, async ({ page }) => {
        test.setTimeout(180_000);
        await page.emulateMedia({ reducedMotion: "reduce" });
        await page.goto(path);
        await page.waitForLoadState("networkidle");
        await page.addStyleTag({
            content: "*, *::before, *::after { transition: none !important; }",
        });
        const failures: string[] = [];
        for (const theme of THEMES) {
            await page.evaluate(async (slug) => {
                const link = document.querySelector<HTMLLinkElement>(
                    "link[data-lily-theme-picker]",
                )!;
                const href = `/assets/themes/${slug}.css`;
                if (new URL(link.href).pathname !== href) {
                    await new Promise((resolve, reject) => {
                        link.onload = resolve;
                        link.onerror = () => reject(new Error(`no stylesheet for ${slug}`));
                        link.href = href;
                    });
                }
                document.documentElement.dataset.theme = slug;
            }, theme);
            const measure = (selector: string) =>
                page.evaluate((selector) => {
                    const canvas = Object.assign(document.createElement("canvas"), {
                        width: 1,
                        height: 1,
                    });
                    const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
                    const rgba = (colour: string) => {
                        ctx.clearRect(0, 0, 1, 1);
                        ctx.fillStyle = colour;
                        ctx.fillRect(0, 0, 1, 1);
                        const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data;
                        return [r, g, b, a / 255];
                    };
                    const over = (top: number[], under: number[]) =>
                        [0, 1, 2].map((i) => top[i] * top[3] + under[i] * (1 - top[3])).concat(1);
                    const luminance = (colour: number[]) => {
                        const [r, g, b] = colour.map((v) => {
                            const s = v / 255;
                            return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
                        });
                        return 0.2126 * r + 0.7152 * g + 0.0722 * b;
                    };
                    const worst: Record<string, number> = {};
                    for (const element of document.querySelectorAll<HTMLElement>(selector)) {
                        if (!element.textContent?.trim() || !element.checkVisibility()) continue;
                        const layers: number[][] = [];
                        for (let e: Element | null = element; e; e = e.parentElement) {
                            const background = rgba(getComputedStyle(e).backgroundColor);
                            layers.push(background);
                            if (background[3] === 1) break;
                        }
                        const background = layers
                            .reverse()
                            .reduce((b, f) => over(f, b), [255, 255, 255, 1]);
                        const text = over(rgba(getComputedStyle(element).color), background);
                        const [hi, lo] = [luminance(text), luminance(background)].sort(
                            (a, b) => b - a,
                        );
                        const ratio = (hi + 0.05) / (lo + 0.05);
                        const name = `${element.tagName}.${element.className} in .${element.parentElement?.className}`;
                        if (ratio < 4.5)
                            worst[name] = Math.min(worst[name] ?? 99, +ratio.toFixed(2));
                    }
                    return worst;
                }, selector);
            // The site's own text: a component's live demo is the theme's business (bin/check-theme --contrast).
            const rest = await measure(
                ":is(.site-header, .site-footer, main) :is(a, h1, h2, h3):not(.component-demo *, .skip-link), .vs-link, .pl-link, .wcp-link, .wcp-close, .pl-mark",
            );
            for (const [name, ratio] of Object.entries(rest))
                failures.push(`${theme}: ${name} ${ratio}`);
            // An example page has its own shell, with no site footer.
            const footerLink = page.locator(".site-footer-links a").first();
            if ((await footerLink.count()) === 0) continue;
            await footerLink.hover();
            for (const [name, ratio] of Object.entries(await measure(".site-footer-links a:hover")))
                failures.push(`${theme}: hovered ${name} ${ratio}`);
            await page.mouse.move(0, 0);
        }
        expect(failures).toEqual([]);
    });
}
