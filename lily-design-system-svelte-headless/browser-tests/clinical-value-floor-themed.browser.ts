// Clinical values keep a 0.75rem floor (12px at the browser's default) whatever text size a person chooses (tasks.md
// P96-T40, maintainer decision 2026-12-17), in every reference theme. The text-size picker's user-chosen steps go down to
// tiniest, 50%: the page's text follows, but <data>, <time>, the clinical views, the record list items and the national
// identifier views do not drop below the floor, and keep their own size where that is larger.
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
    document.documentElement.removeAttribute("data-text-size");
    document.body.innerHTML = "";
});

// The browser's own text size, which the steps are shares of.
function browserSize() {
    const probe = document.createElement("div");
    probe.style.fontSize = "medium";
    document.documentElement.append(probe);
    const size = parseFloat(getComputedStyle(probe).fontSize);
    probe.remove();
    return size;
}

const VALUES = [
    '<data value="2.5">2.5 mg</data>',
    '<time datetime="2026-12-17T08:30">08:30</time>',
    '<span class="medication-view">Paracetamol 500 mg, 2 tablets</span>',
    '<span class="measurement-instance-view">37.8 °C</span>',
    '<span class="age-view">3 weeks</span>',
    '<span class="observation-view">SpO₂ 94%</span>',
    '<span class="early-warning-score-view">5</span>',
    '<span class="cymru-rhif-y-gwasanaeth-iechyd-gwladol-view">943 476 5919</span>',
    '<span class="record-provenance-view">Recorded by A. Jones</span>',
];

function render(path: string, step: string) {
    style = document.createElement("style");
    style.textContent = themes[path];
    document.head.append(style);
    document.documentElement.setAttribute("data-text-size", step);
    document.body.innerHTML =
        '<p id="text">Rhestr y ward</p><ul class="medication-record-list"><li class="medication-record-list-item">' +
        VALUES.join(" ") +
        "</li></ul>";
    return [...document.querySelectorAll<HTMLElement>("li > *")];
}

test("every theme is loaded", () => {
    expect(names.length).toBe(74);
});

test.each(names)(
    "%s: at tiniest (50%) the page's text halves, clinical values stay at 12px",
    (path) => {
        const floor = 0.75 * browserSize();
        const values = render(path, "tiniest");
        const text = parseFloat(getComputedStyle(document.getElementById("text")!).fontSize);
        // Half the browser's size, or WebKit's own 9px minimum where that is larger.
        expect(text, "the person's choice applies to the page's text").toBeLessThanOrEqual(
            Math.max(0.5 * browserSize(), 9) + 0.01,
        );
        for (const value of values)
            expect(
                parseFloat(getComputedStyle(value).fontSize),
                value.outerHTML,
            ).toBeGreaterThanOrEqual(floor - 0.01);
    },
);

test.each(names)("%s: the floor holds at every step a person can choose", (path) => {
    const floor = 0.75 * browserSize();
    for (const step of ["tinier", "tiny", "smallest", "smaller", "small"]) {
        for (const value of render(path, step))
            expect(
                parseFloat(getComputedStyle(value).fontSize),
                `${step}: ${value.outerHTML}`,
            ).toBeGreaterThanOrEqual(floor - 0.01);
        style?.remove();
    }
});

test.each(names)("%s: at normal size a clinical value keeps its own size", (path) => {
    const values = render(path, "normal");
    const item = parseFloat(getComputedStyle(document.querySelector("li")!).fontSize);
    for (const value of values.filter((v) => !v.matches(".record-provenance-view")))
        expect(parseFloat(getComputedStyle(value).fontSize), value.outerHTML).toBeCloseTo(item, 1);
    expect(
        parseFloat(getComputedStyle(document.querySelector(".record-provenance-view")!).fontSize),
    ).toBeCloseTo(Math.max(0.875 * item, 0.75 * browserSize()), 1);
});
