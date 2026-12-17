// The layout recipes for administration screens (tasks.md P96-T11 and P96-T12, from Roadmaps' tracker): stack, cluster
// and inset; a grid of one to three columns by container width; a static split and a resizable one. Each test reads the
// recipe file itself, so the stylesheet in its comment and its markup are what is tested: a change to either that breaks
// a layout fails here. The host's width is the space the layout is given (container queries, not the viewport), so a
// splitter dragged wider narrows the card grid while the window stays the same.
import { flushSync, mount, unmount } from "svelte";
import { afterEach, describe, expect, test } from "vitest";
import stackRecipe from "../../recipes/flex-stack/stack-cluster-inset.html?raw";
import listRecipe from "../../recipes/flex-stack/on-a-list-or-form.html?raw";
import gridRecipe from "../../recipes/grid/columns-by-container-width.html?raw";
import splitRecipe from "../../recipes/splitter/static-and-resizable-split.html?raw";
import SplitLayoutFixture from "./SplitLayoutFixture.svelte";

/** The CSS between the recipe's "Stylesheet" markers. */
function stylesheetOf(recipe: string): string {
    const match = recipe.match(/\/\* Stylesheet \*\/([\s\S]*?)\/\* End of stylesheet \*\//);
    if (!match) throw new Error("the recipe has no stylesheet");
    return match[1];
}

/** The recipe's markup: no front matter, no comments. */
function markupOf(recipe: string): string {
    return recipe.replace(/^---[\s\S]*?---/, "").replace(/<!--[\s\S]*?-->/g, "");
}

const WELSH_HEADING = "Clinig brechu Llanfairpwllgwyngyllgogerychwyrndrobwllllantysiliogogogoch";

let style: HTMLStyleElement | undefined;
let host: HTMLElement | undefined;
let app: ReturnType<typeof mount> | undefined;
afterEach(() => {
    if (app) unmount(app);
    app = undefined;
    host?.remove();
    style?.remove();
    host = style = undefined;
});

function page(recipes: string[], width: number, markup = ""): HTMLElement {
    style = document.head.appendChild(document.createElement("style"));
    style.textContent = recipes.map(stylesheetOf).join("\n");
    host = document.body.appendChild(document.createElement("div"));
    host.style.setProperty("inline-size", `${width}px`);
    host.innerHTML = markup;
    return host;
}

async function resize(width: number) {
    host!.style.setProperty("inline-size", `${width}px`);
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
}

const tracks = (element: Element) =>
    getComputedStyle(element).gridTemplateColumns.trim().split(/\s+/).length;
const box = (element: Element) => element.getBoundingClientRect();

/** Nothing sticks out of the host: no horizontal scrolling (WCAG 1.4.10). */
function expectReflow(root: HTMLElement) {
    expect(root.scrollWidth).toBeLessThanOrEqual(root.clientWidth);
    const edge = box(root).right + 0.5;
    for (const element of root.querySelectorAll("*")) {
        if (getComputedStyle(element).display === "none") continue;
        expect(box(element).right, element.outerHTML.slice(0, 80)).toBeLessThanOrEqual(edge);
    }
}

describe("Stack, cluster and inset (recipes/flex-stack)", () => {
    test("the recipes write no style attribute", () => {
        for (const recipe of [stackRecipe, listRecipe, gridRecipe, splitRecipe])
            expect(markupOf(recipe)).not.toMatch(/\sstyle=/);
    });

    test("named gaps from the theme's tokens, and an inset with the same space on every side", () => {
        const root = page([stackRecipe], 320, markupOf(stackRecipe));
        const inset = root.querySelector(".container")!;
        for (const side of ["Top", "Right", "Bottom", "Left"] as const)
            expect(getComputedStyle(inset)[`padding${side}`]).toBe("16px");

        const label = root.querySelector(".label")!;
        const hint = root.querySelector(".hint")!;
        const input = root.querySelector(".text-input")!;
        expect(box(hint).top - box(label).bottom).toBeCloseTo(4, 0);
        expect(box(input).top - box(hint).bottom).toBeCloseTo(4, 0);

        // A theme's token changes every stack at once.
        root.style.setProperty("--lily-space-xs", "0.5rem");
        expect(box(input).top - box(hint).bottom).toBeCloseTo(8, 0);
    });

    test("actions wrap at 320px in source order, with nothing out of the panel", () => {
        const root = page([stackRecipe], 320, markupOf(stackRecipe));
        const cluster = root.querySelector('[data-direction="row"]')!;
        const buttons = [...cluster.querySelectorAll("button")];
        // Welsh labels, longer than the English ones.
        ["Canslo'r gwahoddiad", "Cadw fel drafft", "Anfon y gwahoddiad nawr"].forEach(
            (text, index) => (buttons[index].textContent = text),
        );
        const tops = new Set(buttons.map((button) => Math.round(box(button).top)));
        expect(tops.size).toBeGreaterThan(1);
        for (let index = 1; index < buttons.length; index++) {
            const before = box(buttons[index - 1]);
            const after = box(buttons[index]);
            const sameRow = Math.abs(after.top - before.top) < 1;
            if (sameRow) expect(after.left).toBeGreaterThan(before.right);
            else expect(after.top).toBeGreaterThanOrEqual(before.bottom);
        }
        expectReflow(root);
    });

    test("one remaining action leaves no spacer, and none removes the row", () => {
        const root = page([stackRecipe], 600, markupOf(stackRecipe));
        const cluster = root.querySelector<HTMLElement>('[data-direction="row"]')!;
        const [cancel, draft, send] = cluster.querySelectorAll("button");
        cancel.remove();
        draft.remove();
        expect(box(send).right).toBeCloseTo(box(cluster).right, 0);
        expect(box(cluster).height).toBeCloseTo(box(send).height, 0);

        send.remove();
        expect(box(cluster).height).toBe(0);
        expect(getComputedStyle(cluster).display).toBe("none");
    });

    test("the same classes on a form and a list: no wrapper, no bullets, the rows wrap", () => {
        const root = page([stackRecipe], 320, markupOf(listRecipe));
        const form = root.querySelector("form")!;
        const list = root.querySelector("ul")!;
        expect(getComputedStyle(form).display).toBe("flex");
        expect(getComputedStyle(form).rowGap).toBe("16px");
        expect(list.parentElement).toBe(form);
        expect(getComputedStyle(list).display).toBe("flex");
        expect(getComputedStyle(list).listStyleType).toBe("none");
        expect(getComputedStyle(list).paddingLeft).toBe("0px");
        const [first, second] = list.querySelectorAll("li");
        expect(box(second).top - box(first).bottom).toBeCloseTo(8, 0);
        expectReflow(root);
    });
});

describe("Grid by container width (recipes/grid/columns-by-container-width.html)", () => {
    test("one, two and three columns at 320, 600 and 1100 pixels of container, and back", async () => {
        const root = page([gridRecipe], 320, markupOf(gridRecipe));
        const grid = root.querySelector(".grid")!;
        expect(tracks(grid)).toBe(1);
        expectReflow(root);
        await resize(600);
        expect(tracks(grid)).toBe(2);
        await resize(1100);
        expect(tracks(grid)).toBe(3);
        await resize(320);
        expect(tracks(grid)).toBe(1);
    });

    test("a column limit: data-max-columns stops at two, or one", async () => {
        const root = page([gridRecipe], 1100, markupOf(gridRecipe));
        const grid = root.querySelector(".grid")!;
        grid.setAttribute("data-max-columns", "2");
        expect(tracks(grid)).toBe(2);
        grid.setAttribute("data-max-columns", "1");
        expect(tracks(grid)).toBe(1);
    });

    test("data-equal-rows gives every row the tallest's height, in two columns only", async () => {
        const root = page([gridRecipe], 600, markupOf(gridRecipe));
        const grid = root.querySelector(".grid")!;
        const heights = () => [...grid.children].map((item) => Math.round(box(item).height));
        // Two columns: the long heading's row and the next row are the same height.
        expect(new Set(heights()).size).toBe(1);
        grid.removeAttribute("data-equal-rows");
        expect(new Set(heights()).size).toBeGreaterThan(1);
        // One column: each item keeps its own height.
        grid.setAttribute("data-equal-rows", "");
        await resize(320);
        expect(new Set(heights()).size).toBeGreaterThan(1);
    });

    test("a long Welsh heading wraps in its card at 320px", () => {
        const root = page([gridRecipe], 320, markupOf(gridRecipe));
        const heading = root.querySelector('h3[lang="cy"]')!;
        expect(heading.textContent).toBe(WELSH_HEADING);
        expect(heading.scrollWidth).toBeLessThanOrEqual(heading.clientWidth);
        expectReflow(root);
    });
});

describe("A static split and a resizable one (recipes/splitter/static-and-resizable-split.html)", () => {
    test("the static split: one column at 320px, a third and two thirds from 40rem", async () => {
        const root = page([splitRecipe, gridRecipe], 320, markupOf(splitRecipe));
        const split = root.querySelector('[data-columns="split"]')!;
        expect(tracks(split)).toBe(1);
        expect(getComputedStyle(root.querySelector(".splitter")!).display).toBe("none");
        expectReflow(root);
        await resize(800);
        expect(tracks(split)).toBe(2);
        const [nav, section] = split.children;
        expect(box(section).width).toBeGreaterThan(box(nav).width * 1.8);
    });

    test("dragging the pane wider drops a column from the card grid; the window does not change", async () => {
        const root = page([splitRecipe, gridRecipe], 1400);
        app = mount(SplitLayoutFixture, { target: root, props: { heading: WELSH_HEADING } });
        flushSync();
        const nav = root.querySelector("nav")!;
        const splitter = root.querySelector<HTMLElement>(".splitter")!;
        const cards = root.querySelector('[data-columns="by-width"]')!;
        expect(root.querySelectorAll("[style]").length).toBe(2); // the host and the frame's --split-start, both CSSOM
        expect(box(nav).width).toBeCloseTo(256, 0);
        expect(tracks(cards)).toBe(3);

        splitter.dispatchEvent(new KeyboardEvent("keydown", { key: "End", bubbles: true }));
        flushSync();
        expect(splitter.getAttribute("aria-valuenow")).toBe("640");
        expect(box(nav).width).toBeCloseTo(640, 0);
        expect(tracks(cards)).toBe(2);

        // A narrower layout: the pane stops at half, and the cards go to one column with the Welsh heading wrapped.
        await resize(900);
        expect(box(nav).width).toBeCloseTo(450, 0);
        expect(tracks(cards)).toBe(1);
        const heading = root.querySelector('h3[lang="cy"]')!;
        expect(heading.scrollWidth).toBeLessThanOrEqual(heading.clientWidth);
        expectReflow(root);

        // The narrowest: the panes stack and the splitter leaves the page and the tab order.
        await resize(320);
        expect(getComputedStyle(splitter).display).toBe("none");
        expect(tracks(cards)).toBe(1);
        expectReflow(root);

        await resize(1400);
        splitter.dispatchEvent(new KeyboardEvent("keydown", { key: "Home", bubbles: true }));
        flushSync();
        expect(box(nav).width).toBeCloseTo(208, 0);
        expect(tracks(cards)).toBe(3);
    });
});
