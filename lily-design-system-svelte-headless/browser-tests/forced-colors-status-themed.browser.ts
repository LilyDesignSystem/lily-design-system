// Status chips and status lights under forced colours, in every reference theme (tasks.md P96-T56, from the 2026-12-17
// refresh of external design systems). Forced colours (Windows High Contrast) replace every fill with the page colour, so a
// status light's dot vanished and a status tag, badge or red-amber-green value lost the outline that made it a chip. The
// shared "Forced colours" section outlines each chip and draws the dot in the text colour; the words beside them carry the
// status. Chromium and Firefox force the colours; WebKit only matches the media query, so the outline is what it checks.
import { afterAll, afterEach, beforeAll, expect, test } from "vitest";
import { commands } from "vitest/browser";
import { contrast, rgba } from "./colour";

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
<span id="canvas" style="background: Canvas; forced-color-adjust: none">.</span>`;

let style: HTMLStyleElement | undefined;
afterEach(() => {
    style?.remove();
    document.body.innerHTML = "";
});
beforeAll(() => commands.emulateMedia({ forcedColors: "active" }));
afterAll(() => commands.emulateMedia({ forcedColors: null }));

test("every theme is loaded, and colours are forced", () => {
    expect(names.length).toBe(74);
    expect(matchMedia("(forced-colors: active)").matches).toBe(true);
});

test.each(names)("%s: status chips keep an outline and a status light keeps its dot", (path) => {
    style = document.createElement("style");
    style.textContent = themes[path];
    document.head.append(style);
    document.body.innerHTML = markup;
    for (const selector of [".status-tag", ".badge", ".tag", ".red-amber-green-view"]) {
        const box = getComputedStyle(document.querySelector(selector)!);
        expect(box.borderTopStyle, selector).toBe("solid");
        expect(parseFloat(box.borderTopWidth), selector).toBeGreaterThanOrEqual(1);
    }
    const dot = rgba(
        getComputedStyle(document.querySelector(".status-light")!, "::before").backgroundColor,
    );
    const canvas = rgba(getComputedStyle(document.querySelector("#canvas")!).backgroundColor);
    expect(dot[3], "the dot is opaque").toBe(255);
    expect(contrast(dot, canvas), "the dot against the page").toBeGreaterThanOrEqual(3);
});
