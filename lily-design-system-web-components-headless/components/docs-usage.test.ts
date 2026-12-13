// The Usage example on each component page (components/{slug}.md) is the markup its Storybook story renders, so the
// page cannot drift from a story the package runs (tasks.md P79-T4). Both are parsed as HTML and compared without
// whitespace, which Prettier rewraps in Markdown; a bare <div> wrapper a story adds is not shown.
import { describe, expect, test } from "vitest";

const stories = import.meta.glob("./*.stories.ts");

// Prettier rewraps markup in Markdown, so whitespace runs are one space and none sits beside a tag's brackets.
const squash = (html: string): string =>
    html
        .replace(/\s+/g, " ")
        .replace(/\s*([<>])\s*/g, "$1")
        .trim();

function normal(html: string): string {
    const template = document.createElement("template");
    template.innerHTML = html.trim();
    let root: Element | DocumentFragment = template.content;
    const only = root.children.length === 1 ? root.firstElementChild : null;
    if (only && only.localName === "div" && only.attributes.length === 0) root = only;
    return root instanceof Element ? squash(root.innerHTML) : squash(template.innerHTML);
}

const docs = import.meta.glob("./*.md", {
    query: "?raw",
    import: "default",
    eager: true,
}) as Record<string, string>;
const pages = Object.keys(docs).map((f) => f.slice(2));

describe("component page usage matches its story", () => {
    test("every page with a story has a Usage block", () => {
        const missing = pages.filter((f) => {
            const slug = f.slice(0, -3);
            return `./${slug}.stories.ts` in stories && !/^## Usage$/m.test(docs["./" + f]);
        });
        expect(missing).toEqual([]);
    });
    for (const page of pages) {
        const slug = page.slice(0, -3);
        const load = stories[`./${slug}.stories.ts`];
        const text = docs["./" + page];
        const block = text.match(/^## Usage\n[\s\S]*?^```html\n([\s\S]*?)^```/m);
        if (!load || !block) continue;
        test(slug, async () => {
            const meta = (
                (await load()) as { default: { render: (a: object) => Element; args?: object } }
            ).default;
            const rendered = meta.render({ ...(meta.args ?? {}) });
            expect(normal(block[1])).toBe(normal(rendered.outerHTML));
        });
    }
});
