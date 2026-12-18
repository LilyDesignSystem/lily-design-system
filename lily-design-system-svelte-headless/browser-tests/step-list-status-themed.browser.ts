// A step list's states never rest on colour alone, in every theme (WCAG 1.4.1; tasks.md P96-T70): a finished step's number
// becomes a tick, a failed one's an exclamation mark, and the current step is bold.
import { afterEach, expect, test } from "vitest";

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

test("every theme is loaded", () => {
    expect(names.length).toBe(74);
});

test.each(names)(
    "%s: finished, current, failed and waiting steps differ without colour",
    (path) => {
        style = document.createElement("style");
        style.textContent = themes[path];
        document.head.append(style);
        document.body.innerHTML = `<ol class="step-list" aria-label="Progress">
        <li class="step-list-item" data-status="finished" id="finished"><span>Reason</span></li>
        <li class="step-list-item" data-status="error" id="error"><span>Date</span></li>
        <li class="step-list-item" data-status="in-progress" data-current id="current"><span aria-current="step">Details</span></li>
        <li class="step-list-item" data-status="waiting" id="waiting"><span>Check</span></li></ol>`;
        const el = (id: string) => document.getElementById(id)!;
        const mark = (id: string) => getComputedStyle(el(id), "::before").content;
        const weight = (id: string) =>
            Number(getComputedStyle(el(id).firstElementChild!).fontWeight);
        expect(mark("finished")).toContain("✓");
        expect(mark("error")).toContain("!");
        for (const id of ["current", "waiting"]) expect(mark(id)).toContain("counter(");
        expect(weight("current")).toBeGreaterThan(weight("waiting"));
    },
);
