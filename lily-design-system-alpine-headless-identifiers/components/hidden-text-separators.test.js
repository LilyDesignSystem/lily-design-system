// hidden-text-separators.test.js
// Visually hidden text keeps its separator (tasks.md P96-T41). A plain space at the edge of a .screen-reader-span is lost
// from the text Chromium exposes, because the themes clip the span into an absolutely positioned box of its own (measured
// 2026-12-17, docs/patterns/speech-separators): Orca read "Age3 weeks". Only a no-break space survives, so each identifier view's shipped markup
// never starts or ends hidden text with a plain space, and a hidden label read before a visible value ends with a no-break space.
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const dir = dirname(fileURLToPath(import.meta.url));
const NBSP = String.fromCharCode(0xa0);
const files = readdirSync(dir)
    .filter((f) => f.endsWith(".html"))
    .sort();

function hiddenTexts(file) {
    document.body.innerHTML = readFileSync(join(dir, file), "utf8");
    const texts = [...document.querySelectorAll(".screen-reader-span")].map(
        (s) => s.textContent ?? "",
    );
    document.body.innerHTML = "";
    // An empty span is filled at run time (a character counter's status), so it has no edge to check.
    return texts.filter((t) => t !== "");
}

describe("hidden text separators", () => {
    it.each(files)("%s: no plain space at either edge of hidden text", (file) => {
        // Whitespace alone is a placeholder for the consumer's content (screen-reader-span.html).
        for (const text of hiddenTexts(file).filter((t) => t.trim() !== ""))
            expect(text).not.toMatch(/^[ \t\r\n]|[ \t\r\n]$/);
    });

    it.each(files.filter((f) => f.endsWith("-view.html")))(
        "%s: a hidden label before the value ends with a no-break space",
        (file) => {
            for (const text of hiddenTexts(file)) expect(text.endsWith(NBSP)).toBe(true);
        },
    );
});
