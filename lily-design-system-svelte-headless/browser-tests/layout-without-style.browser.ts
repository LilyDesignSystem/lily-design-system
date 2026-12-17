// FlexStack and Grid without a style attribute, under a strict Content Security Policy (Roadmaps' tracker,
// 2026-12-17). The page under test is an iframe whose policy is style-src 'self' with no 'unsafe-inline': a style
// attribute in its markup is dropped. The components render with inlineStyle={false}, their markup is parsed in that
// page (as server HTML would be), and the consumer's own stylesheet, loaded from 'self', lays them out from their
// data-* attributes. The iframe is then resized, and the container queries change the column count with no inline
// style and no !important. A semantic <ul class="grid"> gets the same layout from the same rules.
import { createRawSnippet, flushSync, mount, unmount } from "svelte";
import { afterEach, describe, expect, test } from "vitest";
import FlexStack from "../components/FlexStack/FlexStack.svelte";
import Grid from "../components/Grid/Grid.svelte";
import cssUrl from "./layout-without-style.css?url";

// The page's own origin is named beside 'self': with 'self' alone, Firefox did not load the stylesheet in this srcdoc
// page (seen 2026-12-17). Neither allows a style attribute.
const POLICY = `default-src 'none'; style-src 'self' ${location.origin}`;

const items = createRawSnippet(() => ({
    render: () => "<div><p>One</p><p>Two</p><p>Three</p><p>Four</p></div>",
}));
const children = createRawSnippet(() => ({ render: () => "<span>Label</span>" }));

// The component's markup, rendered by Svelte with inlineStyle={false}.
function markupOf(
    component: typeof Grid | typeof FlexStack,
    props: Record<string, unknown>,
): string {
    const scratch = document.body.appendChild(document.createElement("div"));
    const app = mount(component as never, { target: scratch, props: props as never });
    flushSync();
    const html = scratch.innerHTML;
    unmount(app);
    scratch.remove();
    return html;
}

let frame: HTMLIFrameElement | undefined;
afterEach(() => {
    frame?.remove();
    frame = undefined;
});

async function pageWith(body: string, width: number): Promise<Document> {
    frame = document.createElement("iframe");
    frame.width = String(width);
    frame.height = "600";
    const href = new URL(cssUrl, location.href).href;
    frame.srcdoc = `<!doctype html><html><head><meta http-equiv="Content-Security-Policy" content="${POLICY}"><link rel="stylesheet" href="${href}"></head><body>${body}</body></html>`;
    const loaded = new Promise((resolve) =>
        frame!.addEventListener("load", resolve, { once: true }),
    );
    document.body.appendChild(frame);
    await loaded;
    const doc = frame.contentDocument!;
    await expect.poll(() => doc.styleSheets.length).toBe(1);
    return doc;
}

async function resize(width: number) {
    frame!.width = String(width);
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
}

const tracks = (element: Element) =>
    getComputedStyle(element).gridTemplateColumns.trim().split(/\s+/).length;

describe("FlexStack and Grid without a style attribute, under style-src 'self'", () => {
    test("the policy is on: a style attribute in the page is dropped", async () => {
        const doc = await pageWith('<p id="control" style="display: none">Control</p>', 320);
        expect(getComputedStyle(doc.getElementById("control")!).display).toBe("block");
    });

    test("Grid and a semantic list lay out from data-* on first render and on resize", async () => {
        const grid = markupOf(Grid, {
            inlineStyle: false,
            columns: "cards",
            gap: "md",
            children: items,
        });
        const list =
            '<ul class="grid" data-columns="cards" data-gap="md" role="list"><li>One</li><li>Two</li><li>Three</li><li>Four</li></ul>';
        const flex = markupOf(FlexStack, {
            inlineStyle: false,
            direction: "row",
            gap: "sm",
            align: "center",
            children,
        });
        expect(grid + flex).not.toMatch(/\sstyle=/);

        const doc = await pageWith(
            `<section>${grid}</section><section>${list}</section>${flex}`,
            320,
        );
        const [gridRoot, listRoot] = [...doc.querySelectorAll(".grid")];
        const flexRoot = doc.querySelector(".flex-stack")!;
        expect(doc.querySelectorAll("[style]").length).toBe(0);

        expect(getComputedStyle(gridRoot).display).toBe("grid");
        expect(getComputedStyle(gridRoot).rowGap).toBe("16px");
        expect(tracks(gridRoot)).toBe(1);
        expect(tracks(listRoot)).toBe(1);
        expect(getComputedStyle(flexRoot).display).toBe("flex");
        expect(getComputedStyle(flexRoot).flexDirection).toBe("row");
        expect(getComputedStyle(flexRoot).alignItems).toBe("center");

        await resize(700);
        expect(tracks(gridRoot)).toBe(2);
        expect(tracks(listRoot)).toBe(2);

        await resize(1400);
        expect(tracks(gridRoot)).toBe(3);
        expect(tracks(listRoot)).toBe(3);

        await resize(320);
        expect(tracks(gridRoot)).toBe(1);
        expect(doc.querySelectorAll("[style]").length).toBe(0);
    });
});
