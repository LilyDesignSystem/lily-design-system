// Collapsible's closed height is predictable (tasks.md P96-T26; the Roadmaps DHCW tracker, "Give Collapsible a predictable
// closed height"). On the Roadmaps public index a summary styled inline-flex sat in a taller anonymous line, and hydration
// moved the content below it down 5px. Here the server HTML (ssr-tests/collapsible-closed-height.ssr.ts; run
// `pnpm run test:ssr` first, as `bin/ci` does) is put in the page under every reference theme, measured, hydrated with
// the same props and measured again: nothing below it moves, and the closed details is exactly its summary plus its own
// padding and border, with the theme's summary and with a consumer's block flex one, in English and Welsh. A summary
// still wraps when the reader enlarges text.
import { flushSync, hydrate, unmount } from "svelte";
import { afterEach, expect, test, vi } from "vitest";
import Collapsible from "../components/Collapsible/Collapsible.svelte";
import { COLLAPSIBLE_CASES } from "./collapsible-closed-height-cases";

const written = import.meta.glob<Record<string, string>>(
    "../ssr-tests/.out/collapsible-html.json",
    {
        eager: true,
        import: "default",
    },
);
const serverHtml: Record<string, string> = Object.values(written)[0] ?? {};

const themes = import.meta.glob("../../themes/*.css", {
    query: "?raw",
    import: "default",
    eager: true,
}) as Record<string, string>;
const names = Object.keys(themes).sort();

// The consumer's own summary layout: a block flex row sized to its content, as the tracker asks, with a line shorter than
// the surrounding text's (the Roadmaps 20px summary). Never inline-flex: an inline box sits in a line as tall as the
// details' own line height, the 25px line of the tracker, so the closed height is no longer the summary's.
const BLOCK_FLEX =
    ".collapsible { line-height: 1.6; } .collapsible > summary { display: flex; align-items: center; gap: 0.5rem; font-size: 0.875rem; line-height: 1.25rem; padding-block: 0; }";

let app: Record<string, unknown> | undefined;
const added: Element[] = [];
afterEach(() => {
    if (app) unmount(app);
    app = undefined;
    for (const node of added.splice(0)) node.remove();
    vi.restoreAllMocks();
});

function sheet(css: string) {
    const style = document.createElement("style");
    style.textContent = css;
    document.head.append(style);
    added.push(style);
}

const px = (value: string) => parseFloat(value) || 0;

// The closed details is its summary's border box plus its own padding and border, and no more.
function expected(details: HTMLElement): number {
    const css = getComputedStyle(details);
    const summary = details.querySelector("summary")!.getBoundingClientRect().height;
    return (
        summary +
        px(css.paddingTop) +
        px(css.paddingBottom) +
        px(css.borderTopWidth) +
        px(css.borderBottomWidth)
    );
}

test("the server HTML was written first (pnpm run test:ssr)", () => {
    expect(Object.keys(serverHtml).sort()).toEqual(Object.keys(COLLAPSIBLE_CASES).sort());
});

const layouts = { "theme summary": "", "block flex summary": BLOCK_FLEX };
const cases = names.flatMap((path) =>
    Object.entries(layouts).flatMap(([layout, css]) =>
        Object.keys(COLLAPSIBLE_CASES).map(
            (name) => [path.replace(/^.*\//, ""), layout, name, path, css] as const,
        ),
    ),
);

test.each(cases)(
    "%s, %s, %s: hydration moves nothing and the closed height is the summary's",
    async (_, __, name, path, css) => {
        sheet(themes[path] + "\n" + css);
        const container = document.body.appendChild(document.createElement("div"));
        container.style.inlineSize = "320px";
        const after = document.body.appendChild(document.createElement("p"));
        after.textContent = "12 roadmaps";
        added.push(container, after);
        container.innerHTML = serverHtml[name];
        const details = container.querySelector<HTMLDetailsElement>("details.collapsible")!;
        const before = {
            height: details.getBoundingClientRect().height,
            below: after.getBoundingClientRect().top,
        };
        expect(
            Math.abs(before.height - expected(details)),
            "closed height before hydration",
        ).toBeLessThanOrEqual(0.5);

        const said: string[] = [];
        vi.spyOn(console, "warn").mockImplementation((...args) => void said.push(args.join(" ")));
        vi.spyOn(console, "error").mockImplementation((...args) => void said.push(args.join(" ")));
        app = hydrate(Collapsible, { target: container, props: COLLAPSIBLE_CASES[name] as never });
        flushSync();
        expect(said.filter((s) => /hydrat/i.test(s))).toEqual([]);
        expect(container.contains(details), "the server's details is kept").toBe(true);
        expect(details.open).toBe(false);
        expect(details.getBoundingClientRect().height).toBeCloseTo(before.height, 1);
        expect(after.getBoundingClientRect().top).toBeCloseTo(before.below, 1);
        expect(
            Math.abs(details.getBoundingClientRect().height - expected(details)),
        ).toBeLessThanOrEqual(0.5);
    },
);

test.each(names.map((path) => [path.replace(/^.*\//, ""), path] as const))(
    "%s: a Welsh summary wraps at double the text size, inside its details",
    async (_, path) => {
        sheet(themes[path] + "\n" + BLOCK_FLEX);
        const container = document.body.appendChild(document.createElement("div"));
        container.style.cssText = "inline-size: 320px; font-size: 200%";
        added.push(container);
        container.innerHTML = serverHtml.welsh;
        app = hydrate(Collapsible, { target: container, props: COLLAPSIBLE_CASES.welsh as never });
        flushSync();
        const details = container.querySelector<HTMLDetailsElement>("details.collapsible")!;
        const summary = details.querySelector("summary")!;
        const line = summary.getBoundingClientRect().height;
        expect(line).toBeGreaterThan(px(getComputedStyle(summary).fontSize) * 2);
        expect(summary.scrollWidth).toBeLessThanOrEqual(summary.clientWidth + 1);
        expect(details.scrollWidth).toBeLessThanOrEqual(details.clientWidth + 1);
        expect(
            Math.abs(details.getBoundingClientRect().height - expected(details)),
        ).toBeLessThanOrEqual(0.5);
    },
);
