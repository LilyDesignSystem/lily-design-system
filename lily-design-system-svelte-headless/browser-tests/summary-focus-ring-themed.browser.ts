// The themes' focus ring on a <summary> (the focus-ring contract, tasks.md P22-T10). No theme's shared rule named it, so a
// details, a tool call or a record editor's section showed the browser's own thin ring under all 74 themes.
import { afterEach, expect, test } from "vitest";
import { userEvent } from "vitest/browser";

const themes = import.meta.glob("../../themes/*.css", {
    query: "?raw",
    import: "default",
    eager: true,
}) as Record<string, string>;
const names = Object.keys(themes).sort();

let style: HTMLStyleElement | undefined;
afterEach(() => {
    style?.remove();
    document.body.innerHTML = "";
});

test("there are 74 themes", () => expect(names).toHaveLength(74));

test.each(names)("%s draws its own ring on a focused summary", async (path) => {
    style = document.createElement("style");
    style.textContent = themes[path] + "*, *::before, *::after { transition: none !important }";
    document.head.append(style);
    document.body.innerHTML = `
<details class="details"><summary>Help</summary><p>Text</p></details>
<details class="tool-call"><summary class="tool-call-summary">Search</summary><p>Text</p></details>
<details class="record-editor-section"><summary class="record-editor-section-legend">Medicines</summary></details>`;
    for (const summary of document.querySelectorAll("summary")) {
        await userEvent.keyboard("{Tab}");
        expect(document.activeElement).toBe(summary);
        const { outlineStyle, outlineWidth } = getComputedStyle(summary);
        expect(outlineStyle, summary.className).toBe("solid");
        expect(parseFloat(outlineWidth), summary.className).toBeGreaterThanOrEqual(2);
    }
});

// An error of the form as a whole takes focus (tasks.md P86-T6): the same ring, and a gap before the first field.
test.each(names)(
    "%s draws its ring on a focused error summary, clear of the fields",
    async (path) => {
        style = document.createElement("style");
        style.textContent = themes[path] + "*, *::before, *::after { transition: none !important }";
        document.head.append(style);
        document.body.innerHTML = `
<button type="button">Before</button>
<div class="error-summary" tabindex="-1"><p>There is a problem</p></div>
<form class="record-editor"><div class="record-editor-error-summary" tabindex="-1"><p>One</p></div>
<div class="record-editor-fields"><div class="field">Name</div></div></form>`;
        await userEvent.keyboard("{Tab}");
        for (const box of document.querySelectorAll<HTMLElement>("[tabindex]")) {
            box.focus();
            const { outlineStyle, outlineWidth } = getComputedStyle(box);
            expect(outlineStyle, box.className).toBe("solid");
            expect(parseFloat(outlineWidth), box.className).toBeGreaterThanOrEqual(2);
        }
        const bottom = document
            .querySelector(".record-editor-error-summary")!
            .getBoundingClientRect().bottom;
        // The theme's own gap between fields, or more: a compact theme's is 7px.
        const fields = document.querySelector(".record-editor-fields")!;
        const gap = parseFloat(getComputedStyle(fields).rowGap);
        expect(gap).toBeGreaterThan(0);
        expect(fields.getBoundingClientRect().top - bottom).toBeGreaterThanOrEqual(gap - 0.5);
    },
);
