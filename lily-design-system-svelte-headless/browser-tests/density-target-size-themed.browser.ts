// Density and target size in the reference themes (maintainer decisions 2026-12-17; tasks.md P96-T34).
//
// data-target-size takes hit-area size out of data-density: "minimum" is WCAG 2.2 SC 2.5.8 (24x24), "enhanced" SC 2.5.5
// (44x44), and the nearest data-target-size wins. data-density takes seven values, densest first: data-density="highest"
// (24px, a stylus or a mouse, the one level exempt from the coarse-pointer 44px floor), "higher" (28px), "high" (32px
// compact actions, the staff editor), "normal" (the theme's own sizes), "low" (44px, a 40px checkbox), "lower" (48px) and
// "lowest" (56px, 1rem between targets and WCAG 1.4.12 text spacing). "compact" and "touch" stay as deprecated aliases of
// data-density="high" and data-target-size="enhanced" until 1.0.
//
// Every size is measured on the rendered page in every theme (the practitioner themes have a smaller root size); the
// coarse-pointer tests run in the light, dark and both DHCW themes, with Chromium's touch emulation, which is what makes
// (pointer: coarse) match.
import { afterEach, describe, expect, test } from "vitest";
import { cdp, server } from "vitest/browser";

const chromium = server.browser === "chromium";
const themes = import.meta.glob("../../themes/*.css", {
    query: "?raw",
    import: "default",
    eager: true,
}) as Record<string, string>;
const names = Object.keys(themes).sort();
const gated = [
    "light",
    "dark",
    "united-kingdom-national-health-service-wales-dhcw-design-system",
    "united-kingdom-national-health-service-wales-dhcw-design-system-dark",
].map((slug) => names.find((n) => n.endsWith(`/${slug}.css`))!);

let style: HTMLStyleElement | undefined;
afterEach(async () => {
    style?.remove();
    document.body.innerHTML = "";
    document.documentElement.style.removeProperty("font-size");
    if (chromium) await cdp().send("Emulation.setTouchEmulationEnabled", { enabled: false });
});

function theme(path: string) {
    style?.remove();
    style = document.createElement("style");
    style.textContent = themes[path];
    document.head.append(style);
}

async function coarse() {
    await cdp().send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 1 });
    expect(matchMedia("(pointer: coarse)").matches).toBe(true);
}

const rem = () => parseFloat(getComputedStyle(document.documentElement).fontSize);
const box = (id: string) => document.getElementById(id)!.getBoundingClientRect();
const smallest = (id: string) => Math.min(box(id).width, box(id).height);

const levels = ["highest", "higher", "high", "normal", "low", "lower", "lowest"] as const;
type Level = (typeof levels)[number];

// One region per level: a standard action, a compact action (a button that itself carries the value), a text field
// and a checkbox. Welsh labels, which run longer than English.
function region(level: string, attribute = "data-density"): string {
    return (
        `<div ${attribute}="${level}" style="display: flex; flex-wrap: wrap; align-items: flex-start">` +
        `<button class="button" type="button" id="${level}-standard">Cyhoeddi</button>` +
        `<button class="button" type="button" id="${level}-compact" ${attribute}="${level}">Mwy</button>` +
        `<input class="text-input" type="text" id="${level}-input" aria-label="Enw">` +
        `<input class="checkbox-input" type="checkbox" id="${level}-box" aria-label="Dewis">` +
        "</div>"
    );
}

const plain =
    '<div style="display: flex; flex-wrap: wrap; align-items: flex-start">' +
    '<button class="button" type="button" id="plain-standard">Cyhoeddi</button>' +
    '<input class="text-input" type="text" id="plain-input" aria-label="Enw">' +
    '<input class="checkbox-input" type="checkbox" id="plain-box" aria-label="Dewis">' +
    "</div>";

function render() {
    document.body.innerHTML = plain + levels.map((level) => region(level)).join("");
}

// What makes one level visibly different from the next: its actions, field and checkbox, and the gap after an action.
function signature(level: Level): number[] {
    const gap = box(`${level}-compact`).left - box(`${level}-standard`).right;
    return [
        box(`${level}-standard`).height,
        box(`${level}-compact`).height,
        box(`${level}-input`).height,
        box(`${level}-box`).height,
        Math.round(Math.abs(gap)),
    ].map((n) => Math.round(n));
}

describe("data-density levels", () => {
    test.each(names)("%s: each level's smallest target, with a mouse", (path) => {
        theme(path);
        render();
        const r = rem();
        // The three dense levels: the compact action is the smallest target, the standard one a step larger.
        expect(box("highest-compact").height, "highest: 24px").toBeCloseTo(
            Math.max(24, 1.5 * r),
            0,
        );
        expect(box("highest-standard").height, "highest: 28px").toBeCloseTo(
            Math.max(24, 1.75 * r),
            0,
        );
        expect(box("higher-compact").height, "higher: 28px").toBeCloseTo(1.75 * r, 0);
        expect(box("higher-standard").height, "higher: 32px").toBeCloseTo(2 * r, 0);
        expect(box("high-compact").height, "high: 32px").toBeCloseTo(2 * r, 0);
        expect(box("high-standard").height, "high: 40px").toBeCloseTo(2.5 * r, 0);
        for (const level of ["highest", "higher", "high"]) {
            expect(box(`${level}-box`).height, `${level}: a 24px checkbox`).toBeCloseTo(
                Math.max(24, 1.5 * r),
                0,
            );
            for (const part of ["standard", "compact", "input", "box"])
                expect(
                    smallest(`${level}-${part}`),
                    `${level} ${part}: never below 24px`,
                ).toBeGreaterThanOrEqual(23.5);
        }
        // normal: the theme's own sizes.
        expect(box("normal-standard").height).toBeCloseTo(box("plain-standard").height, 1);
        expect(box("normal-input").height).toBeCloseTo(box("plain-input").height, 1);
        expect(box("normal-box").height).toBeCloseTo(box("plain-box").height, 1);
        // low: 44px targets and a 40px checkbox; lower 48px and lowest 56px, the checkbox included.
        for (const part of ["standard", "compact", "input"])
            expect(smallest(`low-${part}`), `low ${part}`).toBeGreaterThanOrEqual(
                Math.max(44, 2.75 * r) - 0.5,
            );
        expect(box("low-box").height, "low: a 40px checkbox").toBeCloseTo(2.5 * r, 0);
        for (const part of ["standard", "compact", "input", "box"]) {
            expect(smallest(`lower-${part}`), `lower ${part}`).toBeGreaterThanOrEqual(
                Math.max(48, 3 * r) - 0.5,
            );
            expect(smallest(`lowest-${part}`), `lowest ${part}`).toBeGreaterThanOrEqual(
                Math.max(56, 3.5 * r) - 0.5,
            );
        }
    });

    test.each(names)("%s: each level is visibly different from its neighbours", (path) => {
        theme(path);
        render();
        for (let i = 1; i < levels.length; i++)
            expect(signature(levels[i]), `${levels[i - 1]} and ${levels[i]}`).not.toEqual(
                signature(levels[i - 1]),
            );
    });

    test.skipIf(!chromium).each(gated)(
        "%s: under a coarse pointer only highest goes below 44px, never below 24px",
        async (path) => {
            await coarse();
            theme(path);
            render();
            for (const part of ["standard", "compact"]) {
                expect(smallest(`highest-${part}`), `highest ${part}`).toBeLessThan(44);
                expect(smallest(`highest-${part}`), `highest ${part}`).toBeGreaterThanOrEqual(23.5);
            }
            for (const level of ["higher", "high", "normal", "low", "lower", "lowest"])
                for (const part of ["standard", "compact", "input", "box"])
                    expect(smallest(`${level}-${part}`), `${level} ${part}`).toBeGreaterThanOrEqual(
                        level === "lowest" ? 56 : level === "lower" ? 48 : 44,
                    );
        },
    );

    test.each(names)("%s: the nearest data-density wins", (path) => {
        theme(path);
        document.body.innerHTML =
            plain +
            '<div data-density="high"><p id="high-p">Testun</p><div data-density="normal">' +
            '<button class="button" type="button" id="normal-in-high">Cadw</button><p id="normal-p">Testun</p></div></div>' +
            '<div data-density="lowest"><div data-density="high">' +
            '<button class="button" type="button" id="high-in-lowest" data-density="high">Mwy</button>' +
            '<p id="high-in-lowest-p">Testun</p></div></div>' +
            '<div data-density="high"><div data-density="lowest">' +
            '<button class="button" type="button" id="lowest-in-high">Cadw</button></div></div>' +
            '<p id="plain-p">Testun</p>';
        const r = rem();
        expect(
            box("normal-in-high").height,
            "normal inside high: the theme's own button",
        ).toBeCloseTo(box("plain-standard").height, 1);
        expect(getComputedStyle(document.getElementById("normal-p")!).letterSpacing).toBe(
            getComputedStyle(document.getElementById("plain-p")!).letterSpacing,
        );
        expect(
            box("high-in-lowest").height,
            "high inside lowest: a 32px compact action",
        ).toBeCloseTo(2 * r, 0);
        expect(
            getComputedStyle(document.getElementById("high-in-lowest-p")!).letterSpacing,
            "no lowest text spacing inside high",
        ).toBe(getComputedStyle(document.getElementById("high-p")!).letterSpacing);
        expect(box("lowest-in-high").height, "lowest inside high").toBeGreaterThanOrEqual(
            Math.max(56, 3.5 * r) - 0.5,
        );
    });

    test.skipIf(!chromium).each(gated)(
        "%s: under a coarse pointer a level inside highest brings the 44px floor back",
        async (path) => {
            await coarse();
            theme(path);
            document.body.innerHTML =
                '<div data-density="highest"><button class="button" type="button" id="dense">Mwy</button>' +
                '<div data-density="normal"><button class="button" type="button" id="normal">Cadw</button>' +
                '<div data-density="highest"><button class="button" type="button" id="again">Mwy</button></div></div>' +
                '<div data-density="high"><button class="button" type="button" id="high" data-density="high">Mwy</button></div>' +
                '<div data-target-size="enhanced"><button class="button" type="button" id="enhanced">Mwy</button></div></div>';
            expect(box("dense").height).toBeLessThan(44);
            expect(box("normal").height, "normal inside highest").toBeGreaterThanOrEqual(44);
            expect(box("again").height, "highest inside that again").toBeLessThan(44);
            expect(box("high").height, "high inside highest").toBeGreaterThanOrEqual(44);
            expect(
                box("enhanced").height,
                "an enhanced target size inside highest",
            ).toBeGreaterThanOrEqual(44);
        },
    );

    test.each(names)('%s: data-density="compact" is still an alias of "high"', (path) => {
        theme(path);
        document.body.innerHTML = region("high") + region("compact");
        for (const part of ["standard", "compact", "input", "box"])
            expect(box(`compact-${part}`).height, part).toBeCloseTo(box(`high-${part}`).height, 1);
    });
});

describe("data-target-size", () => {
    test.each(names)(
        '%s: "enhanced" gives 44px targets with a mouse; "touch" is its alias',
        (path) => {
            theme(path);
            document.body.innerHTML =
                plain +
                region("enhanced", "data-target-size") +
                region("touch") +
                region("minimum", "data-target-size");
            expect(smallest("plain-box")).toBeLessThan(24);
            for (const part of ["standard", "input", "box"]) {
                expect(smallest(`enhanced-${part}`), `enhanced ${part}`).toBeGreaterThanOrEqual(44);
                expect(smallest(`touch-${part}`), `touch ${part}`).toBeGreaterThanOrEqual(44);
                expect(smallest(`minimum-${part}`), `minimum ${part}: 24px`).toBeGreaterThanOrEqual(
                    24,
                );
            }
            expect(smallest("minimum-box"), "minimum: a 24px checkbox").toBeCloseTo(24, 0);
        },
    );

    test.each(names)("%s: the nearest data-target-size wins", (path) => {
        theme(path);
        document.body.innerHTML =
            plain +
            '<div data-target-size="enhanced"><div data-target-size="minimum">' +
            '<button class="button" type="button" id="minimum-in-enhanced">Cadw</button></div></div>' +
            '<div data-target-size="minimum"><div data-target-size="enhanced">' +
            '<input class="checkbox-input" type="checkbox" id="enhanced-in-minimum" aria-label="Dewis"></div></div>' +
            '<div data-target-size="enhanced"><div data-density="high">' +
            '<button class="button" type="button" id="high-in-enhanced" data-density="high">Mwy</button>' +
            '<p id="high-p">Testun</p></div></div>';
        expect(box("minimum-in-enhanced").height).toBeCloseTo(box("plain-standard").height, 1);
        expect(smallest("enhanced-in-minimum")).toBeGreaterThanOrEqual(44);
        expect(
            box("high-in-enhanced").height,
            "density does not end a target size",
        ).toBeGreaterThanOrEqual(44);
    });

    test.skipIf(!chromium).each(gated)(
        '%s: "minimum" never lowers the coarse-pointer floor',
        async (path) => {
            await coarse();
            theme(path);
            document.body.innerHTML = region("minimum", "data-target-size");
            for (const part of ["standard", "input", "box"])
                expect(smallest(`minimum-${part}`), part).toBeGreaterThanOrEqual(44);
        },
    );
});

describe('data-density="lowest"', () => {
    const markup =
        '<div data-density="lowest" lang="cy" id="lowest">' +
        '<div style="display: flex"><button class="button" type="button" id="one">Cadw</button>' +
        '<button class="button" type="button" id="two">Canslo</button></div>' +
        '<input class="text-input" type="text" id="three" aria-label="Enw" style="display: block">' +
        '<input class="text-input" type="text" id="four" aria-label="Cyfeiriad" style="display: block">' +
        '<p id="para">Rhowch eich enw llawn fel y mae ar eich cerdyn meddygol, gan gynnwys unrhyw enwau canol.</p>' +
        "</div>";

    test.each(names)("%s: at least 1rem between adjacent targets", (path) => {
        theme(path);
        document.body.innerHTML = markup;
        const r = rem();
        const across = Math.max(
            box("two").left - box("one").right,
            box("one").left - box("two").right,
        );
        expect(across, "side by side").toBeGreaterThanOrEqual(r - 0.5);
        expect(box("four").top - box("three").bottom, "one above the other").toBeGreaterThanOrEqual(
            r - 0.5,
        );
        expect(
            box("three").top - box("two").bottom,
            "an action above a field",
        ).toBeGreaterThanOrEqual(r - 0.5);
    });

    test.each(names)("%s: WCAG 1.4.12 text spacing, text size unchanged", (path) => {
        theme(path);
        document.body.innerHTML = markup + '<p id="outside">Testun</p>';
        const p = getComputedStyle(document.getElementById("para")!);
        const size = parseFloat(p.fontSize);
        expect(size, "text size unchanged").toBe(
            parseFloat(getComputedStyle(document.getElementById("outside")!).fontSize),
        );
        expect(parseFloat(p.letterSpacing)).toBeCloseTo(0.12 * size, 1);
        expect(parseFloat(p.wordSpacing)).toBeCloseTo(0.16 * size, 1);
        expect(parseFloat(p.lineHeight)).toBeGreaterThanOrEqual(1.5 * size - 0.1);
        expect(parseFloat(p.marginBlockEnd)).toBeCloseTo(2 * size, 1);
    });

    test.each(names)("%s: no horizontal overflow at 320px with a 200% text size", (path) => {
        theme(path);
        document.documentElement.style.fontSize = "200%";
        document.body.innerHTML =
            '<div data-density="lowest" lang="cy" id="column" style="inline-size: 320px">' +
            // A long word in a large heading: the 0.12em letter spacing must not push it past the edge, whatever the font.
            "<h1>Newid eich manylion cyswllt yn Llanfairpwllgwyngyll</h1>" +
            "<p>Rhowch eich enw llawn fel y mae ar eich cerdyn meddygol, gan gynnwys unrhyw enwau canol.</p>" +
            '<a class="back-link" href="#top">Yn ôl</a>' +
            '<label for="name">Enw llawn</label>' +
            '<input class="text-input" type="text" id="name">' +
            '<label for="when">Pryd</label><select class="select" id="when"><option>Bore</option><option>Prynhawn</option></select>' +
            '<fieldset class="checkbox-group"><legend>Sut i gysylltu</legend>' +
            '<label><input class="checkbox-input" type="checkbox"> E-bost</label>' +
            '<label><input class="checkbox-input" type="checkbox"> Neges destun</label></fieldset>' +
            '<div style="display: flex; flex-wrap: wrap">' +
            '<button class="button" type="button">Cadw a pharhau</button>' +
            '<button class="button" type="button">Canslo</button></div>' +
            "</div>";
        const column = document.getElementById("column")!;
        const edge = column.getBoundingClientRect();
        expect(column.scrollWidth, "the column does not scroll").toBeLessThanOrEqual(
            column.clientWidth,
        );
        for (const el of column.querySelectorAll("*")) {
            const b = el.getBoundingClientRect();
            expect(b.right, el.outerHTML.slice(0, 60)).toBeLessThanOrEqual(edge.right + 0.5);
            expect(b.left, el.outerHTML.slice(0, 60)).toBeGreaterThanOrEqual(edge.left - 0.5);
        }
    });
});
