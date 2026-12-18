// Status fills print under every reference theme (tasks.md P96-T56, from the 2026-12-17 refresh of external design
// systems). Printed without "background graphics", a browser drops each fill but keeps the text colour, so a status tag's
// white text prints white on white and a status light's dot prints as nothing. The themes' shared "Print status colours"
// section asks for those fills to print as shown: under print media each hook is print-color-adjust: exact, and on screen it
// is left alone.
import { afterAll, afterEach, beforeAll, expect, test } from "vitest";
import { commands } from "vitest/browser";

const themes = import.meta.glob("../../themes/*.css", {
    query: "?raw",
    import: "default",
    eager: true,
}) as Record<string, string>;
const names = Object.keys(themes).sort();

const markup = `
<span class="status-tag" data-type="success">Done</span>
<span class="badge">3</span>
<span class="tag" data-tone="green">Active</span>
<span class="red-amber-green-view" data-value="red">Red</span>
<span class="status-light" data-variant="negative">Failed</span>
<progress class="progress" max="10" value="4">4 of 10</progress>
<div class="button-group" role="group" aria-label="Show">
  <button class="button" type="button" aria-pressed="true">Now</button>
  <button class="button" type="button" aria-pressed="false">Later</button>
</div>`;

let style: HTMLStyleElement | undefined;
afterEach(() => {
    style?.remove();
    document.body.innerHTML = "";
});
beforeAll(() => commands.emulateMedia({ media: "print" }));
afterAll(() => commands.emulateMedia({ media: null }));

function render(path: string) {
    style = document.createElement("style");
    style.textContent = themes[path];
    document.head.append(style);
    document.body.innerHTML = markup;
}

const adjust = (el: Element, pseudo?: string) =>
    getComputedStyle(el, pseudo).getPropertyValue("print-color-adjust");

test("every theme is loaded, and the page is printing", () => {
    expect(names.length).toBe(74);
    expect(matchMedia("print").matches).toBe(true);
});

test.each(names)("%s: status fills print as shown", (path) => {
    render(path);
    for (const selector of [
        ".status-tag",
        ".badge",
        ".tag",
        ".red-amber-green-view",
        ".status-light",
        ".progress",
        '[aria-pressed="true"]',
    ]) {
        expect(adjust(document.querySelector(selector)!), selector).toBe("exact");
    }
    // The dot is a pseudo-element of the status light, and inherits it.
    expect(adjust(document.querySelector(".status-light")!, "::before")).toBe("exact");
    // A button that is not pressed, and the page around them, are the browser's to economise.
    expect(adjust(document.querySelector('[aria-pressed="false"]')!)).toBe("economy");
    expect(adjust(document.body)).toBe("economy");
});

test("on screen the themes leave print-color-adjust alone", async () => {
    await commands.emulateMedia({ media: "screen" });
    try {
        render(names[0]);
        expect(adjust(document.querySelector(".status-tag")!)).toBe("economy");
    } finally {
        await commands.emulateMedia({ media: "print" });
    }
});
