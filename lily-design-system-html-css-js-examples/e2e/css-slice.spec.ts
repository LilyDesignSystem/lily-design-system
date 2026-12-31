// A page that uses five components looks the same with their rules alone as with the whole sheet (tasks.md P22-T14).
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { expect, test, type Page } from "@playwright/test";
import { sheets } from "../../lily-design-system-themes/sheets.js";
import { sliceCss } from "../../lily-design-system-themes/slice.js";

const themes = resolve(__dirname, "../../themes");
const files = sheets(
    (slug: string) => readFileSync(resolve(themes, slug + ".css"), "utf8"),
    JSON.parse(readFileSync(resolve(themes, "shared/themes.json"), "utf8")),
);
const full: string = files.get("components.css");
const COMPONENTS = ["button", "card", "field", "text-input", "error-summary"];
const BODY = `<main>
    <h1>Contact</h1>
    <div class="error-summary" role="alert"><h2>There is a problem</h2><ul><li><a href="#name">Enter your name</a></li></ul></div>
    <div class="card"><h3>Your details</h3>
        <div class="field"><label for="name">Name</label><input class="text-input" id="name" aria-invalid="true" /></div>
        <button class="button" type="button">Save</button>
        <button class="button" type="button" data-variant="secondary" aria-pressed="true">Pin</button>
        <button class="button" type="button" disabled>Send</button>
    </div>
</main>`;

async function show(page: Page, theme: string, css: string) {
    await page.setContent(
        `<!doctype html><html lang="en" data-theme="${theme}"><head><title>Slice</title><style>${files.get(theme + "/theme.css")}${css}</style></head><body>${BODY}</body></html>`,
    );
    const styles = await page.evaluate(() =>
        [...document.querySelectorAll("html, body, body *")].map((element) => {
            const style = getComputedStyle(element);
            return [...style].map((name) => name + ": " + style.getPropertyValue(name)).join("\n");
        }),
    );
    await page.locator("#name").focus();
    return { styles, picture: await page.screenshot({ animations: "disabled", caret: "hide" }) };
}

for (const theme of ["light", "dark"])
    test(`five components look the same with their own rules only, in ${theme}`, async ({
        page,
    }) => {
        const cut = sliceCss(full, COMPONENTS);
        expect(cut.length).toBeLessThan(full.length / 3);
        const whole = await show(page, theme, full);
        const slice = await show(page, theme, cut);
        expect(slice.styles).toEqual(whole.styles);
        expect(slice.picture.equals(whole.picture)).toBe(true);
        // The comparison can fail: without the field and its input the page looks different.
        const less = await show(page, theme, sliceCss(full, ["button", "card"]));
        expect(less.styles).not.toEqual(whole.styles);
    });
