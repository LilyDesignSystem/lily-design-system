// Hidden labels keep their space in the text Chromium exposes (tasks.md P96-T41). A view's hidden label is read before
// its visible value ("Age 3 weeks 2 days"). Measured on 2026-12-17 (docs/patterns/speech-separators): a plain space at
// the edge of a visually hidden span is dropped from the text Chromium exposes, as laid out, because the theme's
// screen-reader-span rule makes the span a clipped, absolutely positioned box of its own, so Orca read "Age3 weeks". Only a
// no-break space survives. The accessible name keeps a space either way, so this reads the exposed text runs (every
// StaticText node under the element, in order, joined with nothing between), as the SvelteKit examples app's
// e2e/exposed-text.ts does. Chromium only: it uses the DevTools protocol.
import { afterEach, expect, test } from "vitest";
import { flushSync, mount, unmount } from "svelte";
import { cdp, server } from "vitest/browser";
import Fixture from "./HiddenTextSeparatorsFixture.svelte";

const themes = import.meta.glob("../../themes/*.css", {
    query: "?raw",
    import: "default",
    eager: true,
}) as Record<string, string>;
// The default theme and DHCW Light, the theme of the Roadmaps check that found the fault.
const names = [
    "../../themes/light.css",
    "../../themes/united-kingdom-national-health-service-wales-dhcw-design-system.css",
];
const chromium = server.browser === "chromium";

const cases: [string, string][] = [
    ["age-view", "Age 3 weeks 2 days"],
    ["age-view-cy", "Oed 3 wythnos 2 ddiwrnod"],
    ["citation", "Source: NICE guideline NG136"],
    ["duration-view", "Length of stay 3 days 4 hours"],
    ["early-warning-score-view", "Early warning score NEWS2"],
    ["iban-view", "IBAN GB82 WEST 1234 5698 7654 32"],
    ["measurement-instance-view", "Blood pressure 120/80 mmHg"],
    ["measurement-system-view", "Measurement system Metric"],
    ["measurement-unit-view", "Unit kilograms"],
    ["medication-view", "Medicine Amoxicillin"],
    ["net-promoter-score-view", "Net Promoter Score 42"],
    ["observation-view", "Potassium 5.4"],
    ["record-provenance-view", "Provenance Signed"],
    ["red-amber-green-view", "Status Amber"],
    ["red-orange-yellow-green-blue-view", "Rating Yellow"],
    ["review-date", "Next review: 15 January 2027"],
    ["status-tag", "Status: Completed"],
    ["status-tag-cy", "Statws: Wedi'i gwblhau"],
    ["theme-view", "Theme Dark"],
];

type DomNode = {
    nodeId: number;
    attributes?: string[];
    children?: DomNode[];
    contentDocument?: DomNode;
    shadowRoots?: DomNode[];
};

function findProbe(node: DomNode, marker: string): number | undefined {
    const attrs = node.attributes ?? [];
    for (let i = 0; i < attrs.length; i += 2) {
        if (attrs[i] === "data-probe" && attrs[i + 1] === marker) return node.nodeId;
    }
    for (const child of [
        ...(node.children ?? []),
        ...(node.shadowRoots ?? []),
        ...(node.contentDocument ? [node.contentDocument] : []),
    ]) {
        const found = findProbe(child, marker);
        if (found !== undefined) return found;
    }
    return undefined;
}

// The exposed text of an element: its StaticText runs, in order, joined with nothing between them.
async function exposedText(el: Element) {
    const marker = `probe-${Math.random().toString(36).slice(2)}`;
    el.setAttribute("data-probe", marker);
    try {
        const session = cdp();
        const { root } = (await session.send("DOM.getDocument", { depth: -1, pierce: true })) as {
            root: DomNode;
        };
        const nodeId = findProbe(root, marker);
        if (nodeId === undefined) throw new Error("probe element not found in the DOM tree");
        const { nodes } = (await session.send("Accessibility.queryAXTree", {
            nodeId,
            role: "StaticText",
        })) as {
            nodes: { name?: { value?: unknown } }[];
        };
        return nodes.map((node) => String(node.name?.value ?? "")).join("");
    } finally {
        el.removeAttribute("data-probe");
    }
}

// A no-break space is read as a space.
const spoken = (text: string) => text.split(String.fromCharCode(0xa0)).join(" ");

let app: ReturnType<typeof mount> | undefined;
let style: HTMLStyleElement | undefined;
afterEach(() => {
    if (app) unmount(app);
    app = undefined;
    style?.remove();
    style = undefined;
    document.body.innerHTML = "";
});

test.skipIf(!chromium).each(names)(
    "%s: each hidden label is spaced from its value",
    async (path) => {
        style = document.createElement("style");
        style.textContent = themes[path];
        document.head.append(style);
        const target = document.createElement("div");
        document.body.append(target);
        app = mount(Fixture, { target });
        flushSync();
        for (const [name, expected] of cases) {
            const el = document.querySelector(`[data-case="${name}"]`)!;
            // The theme hides the label: it is clipped to a 1px box, so the separator depends on the markup alone.
            const hidden = el.querySelector(".screen-reader-span")!;
            expect(hidden.getBoundingClientRect().width, name).toBeLessThanOrEqual(1);
            expect.soft(spoken(await exposedText(el)), name).toContain(expected);
        }
    },
);
