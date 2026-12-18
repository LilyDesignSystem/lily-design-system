/**
 * A date asked for in parts, in every theme (tasks.md P86-T6): its boxes look like the theme's other text fields, each
 * label sits above its box, the boxes share one row on a phone, and the hint and error take the rows below.
 */
import { describe, expect, test } from "vitest";
import { page } from "vitest/browser";

const themes = import.meta.glob("../../themes/*.css", {
    query: "?inline",
    import: "default",
    eager: true,
}) as Record<string, string>;
const names = Object.keys(themes).map((path) => path.replace(/^.*\/(.*)\.css$/, "$1"));

const part = (name: string, size: number) => `
    <label for="${name}">${name}</label>
    <input class="date-field-${name}" id="${name}" type="text" inputmode="numeric" maxlength="${size}">`;

function draw(theme: string, parts = part("day", 2) + part("month", 2) + part("year", 4)) {
    document.documentElement.dataset.theme = theme;
    document.head.innerHTML = "";
    const style = document.createElement("style");
    style.textContent = themes[`../../themes/${theme}.css`];
    document.head.append(style);
    document.body.innerHTML = `
        <input class="text-input" id="text" aria-label="Text">
        <fieldset class="date-field"><legend>Date of birth</legend>${parts}
            <p id="hint">For example, 27 3 2007</p><p id="error" role="alert">Enter a real date</p></fieldset>`;
}
const get = (id: string) => document.getElementById(id)!;
const box = (id: string) => get(id).getBoundingClientRect();
const label = (id: string) => document.querySelector(`label[for="${id}"]`)!.getBoundingClientRect();

test("there are 74 themes", () => expect(names).toHaveLength(74));

describe.each(names)("%s", (theme) => {
    test("the parts look like its text fields and lie in one row under their labels", async () => {
        await page.viewport(320, 700);
        draw(theme);
        const text = getComputedStyle(get("text"));
        for (const id of ["day", "month", "year"]) {
            const style = getComputedStyle(get(id));
            for (const property of [
                "backgroundColor",
                "color",
                "borderTopColor",
                "borderTopWidth",
                "borderTopLeftRadius",
                "fontFamily",
                "fontSize",
                "minHeight",
            ] as const)
                expect(style[property], `${id} ${property}`).toBe(text[property]);
            expect(box(id).top, `${id} under its label`).toBeGreaterThanOrEqual(
                label(id).bottom - 1,
            );
            expect(Math.abs(box(id).left - label(id).left), `${id} in line`).toBeLessThan(2);
            expect(Math.abs(box(id).top - box("day").top), `${id} in the row`).toBeLessThan(2);
            // Room for what is typed in it.
            (get(id) as HTMLInputElement).value = id === "year" ? "2026" : "28";
            expect(get(id).scrollWidth, `${id} fits`).toBeLessThanOrEqual(get(id).clientWidth);
        }
        expect(box("year").width).toBeGreaterThan(box("day").width);
        expect(box("hint").top).toBeGreaterThanOrEqual(box("day").bottom);
        expect(box("error").top).toBeGreaterThanOrEqual(box("hint").bottom - 1);
        expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(320);
    });

    test("a year alone, and the theme's focus ring", () => {
        draw(theme, part("year", 4));
        expect(box("year").top).toBeGreaterThanOrEqual(label("year").bottom - 1);
        expect(box("hint").top).toBeGreaterThanOrEqual(box("year").bottom);
        get("text").focus();
        const ring = getComputedStyle(get("text")).outline;
        get("year").focus();
        expect(getComputedStyle(get("year")).outline).toBe(ring);
    });
});
