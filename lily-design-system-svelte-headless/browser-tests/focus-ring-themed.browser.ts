// Keyboard focus shows the theme's own ring, whole, on every control the catalog's demos hold and on a table cell at the edge
// of a box that scrolls (spec/theme focus ring contract, tasks.md P90-T3). Before, some 70 hooks had only the browser's ring.
import { afterEach, expect, test } from "vitest";
import { componentDemos } from "../../lily-design-system-svelte-sveltekit-examples/src/lib/data/component-demos";

const themes = import.meta.glob("../../themes/*.css", {
    query: "?raw",
    import: "default",
    eager: true,
}) as Record<string, string>;
const slugOf = (path: string) => path.split("/").pop()!.replace(".css", "");

function show(css: string, html: string) {
    document.head.replaceChildren(document.createElement("style"));
    document.head.firstElementChild!.textContent = css;
    document.body.innerHTML = html;
}

function focus(element: HTMLElement) {
    element.focus({ focusVisible: true } as FocusOptions);
    expect(document.activeElement).toBe(element);
    return getComputedStyle(element);
}

// How far a ring reaches past the inside of its box, on the side it passes most.
function cut(element: HTMLElement, box: HTMLElement) {
    const style = getComputedStyle(element);
    const reach = parseFloat(style.outlineWidth) + parseFloat(style.outlineOffset);
    const e = element.getBoundingClientRect();
    const b = box.getBoundingClientRect();
    return Math.max(b.left - e.left, b.top - e.top, e.right - b.right, e.bottom - b.bottom) + reach;
}

afterEach(() => {
    document.head.replaceChildren();
    document.body.replaceChildren();
});

test("every control with a hook in the catalog's demos has the theme's ring", () => {
    for (const slug of [
        "light",
        "united-kingdom-national-health-service-wales-dhcw-design-system",
    ]) {
        const css = themes[`../../themes/${slug}.css`];
        let seen = 0;
        const without: string[] = [];
        show(css, Object.values(componentDemos).join("\n"));
        const controls = document.querySelectorAll<HTMLElement>(
            ":is(a[href], button, input, select, textarea)[class]:not(:disabled, [type=hidden])",
        );
        for (const control of controls) {
            if (!control.checkVisibility()) continue;
            control.focus({ focusVisible: true } as FocusOptions);
            if (document.activeElement !== control) continue;
            seen++;
            const style = getComputedStyle(control);
            const ring = style.outlineStyle === "solid" && parseFloat(style.outlineWidth) >= 2;
            // NHS Wales draws a focused link as a yellow block with a dark bar, in place of a ring.
            const blockInstead = slug !== "light" && style.boxShadow !== "none";
            if (!ring && !blockInstead) without.push(control.className);
        }
        expect(without, slug).toEqual([]);
        expect(seen, slug).toBeGreaterThan(150);
    }
});

const GRID = `<div class="data-grid" id="box"><div role="search"><input class="search-input" id="search" aria-label="Search"></div>
    <table class="data-table" role="grid"><tbody><tr><td class="data-table-td" id="first" tabindex="0">Ann</td>
    <td class="data-table-td" id="last" tabindex="-1">Bob</td></tr></tbody></table></div>`;

test("a cell's ring is inside the cell, and a toolbar field's ring has room, in every theme", () => {
    const paths = Object.keys(themes);
    expect(paths).toHaveLength(74);
    for (const path of paths) {
        show(themes[path], GRID);
        const box = document.getElementById("box")!;
        for (const id of ["first", "last", "search"]) {
            const element = document.getElementById(id)!;
            const style = focus(element);
            expect(style.outlineStyle, `${slugOf(path)} ${id}`).toBe("solid");
            expect(cut(element, box), `${slugOf(path)} ${id}`).toBeLessThanOrEqual(0.5);
        }
    }
});

test("the comparison can fail: a ring outside the cell is cut off", () => {
    show(themes["../../themes/light.css"] + "#first { outline-offset: 2px !important; }", GRID);
    const first = document.getElementById("first")!;
    focus(first);
    expect(cut(first, document.getElementById("box")!)).toBeGreaterThan(0.5);
});

test("a cell a card cannot be dropped on keeps that outline while it has focus", () => {
    show(
        themes["../../themes/light.css"],
        '<table><tbody><tr><td class="kanban-table-td" data-drop-target tabindex="0" id="cell">x</td></tr></tbody></table>',
    );
    expect(focus(document.getElementById("cell")!).outlineStyle).toBe("dashed");
});

test("the selected date's ring takes the cell's text colour, not its fill's", () => {
    for (const [path, css] of Object.entries(themes)) {
        show(
            css,
            '<table class="calendar-table"><tbody><tr><td class="calendar-table-td" aria-selected="true" tabindex="0" id="day">9</td></tr></tbody></table>',
        );
        const style = focus(document.getElementById("day")!);
        expect(style.outlineColor, slugOf(path)).toBe(style.color);
        expect(style.outlineColor, slugOf(path)).not.toBe(style.backgroundColor);
    }
});
