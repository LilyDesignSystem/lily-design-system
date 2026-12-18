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
