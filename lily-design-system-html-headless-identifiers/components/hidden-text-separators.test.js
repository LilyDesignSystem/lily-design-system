// hidden-text-separators.test.js
// Visually hidden text keeps its separator (tasks.md P96-T41). A plain space at the edge of a .screen-reader-span is lost
// from the text Chromium exposes, because the themes clip the span into an absolutely positioned box of its own (measured
// 2026-12-17, docs/patterns/speech-separators): Orca read "Age3 weeks". Only a no-break space survives, so each identifier view's shipped markup
// never starts or ends hidden text with a plain space, and a hidden label read before a visible value ends with a no-break space.

const fs = require("fs");
const path = require("path");

const NBSP = String.fromCharCode(0xa0);
const files = fs
    .readdirSync(__dirname)
    .filter((f) => f.endsWith(".html"))
    .sort();

async function hiddenTexts(file) {
    await browser.url("file://" + path.resolve(__dirname, file));
    const texts = await browser.execute(() =>
        [...document.querySelectorAll(".screen-reader-span")].map((s) => s.textContent || ""),
    );
    // An empty span is filled at run time (a character counter's status), so it has no edge to check.
    return texts.filter((t) => t !== "");
}

describe("hidden text separators", function () {
    for (const file of files) {
        it(file + ": no plain space at either edge of hidden text", async function () {
            // Whitespace alone is a placeholder for the consumer's content (screen-reader-span.html).
            for (const text of (await hiddenTexts(file)).filter((t) => t.trim() !== "")) {
                expect(/^[ \t\r\n]|[ \t\r\n]$/.test(text)).toBe(false);
            }
        });
        if (file.endsWith("-view.html")) {
            it(
                file + ": a hidden label before the value ends with a no-break space",
                async function () {
                    for (const text of await hiddenTexts(file))
                        expect(text.endsWith(NBSP)).toBe(true);
                },
            );
        }
    }
});
