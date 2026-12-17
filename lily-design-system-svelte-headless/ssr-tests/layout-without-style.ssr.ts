import { render } from "svelte/server";
import { describe, expect, test } from "vitest";
import FlexStack from "../components/FlexStack/FlexStack.svelte";
import Grid from "../components/Grid/Grid.svelte";
import { snippet } from "./cases";

// FlexStack and Grid without a style attribute (Roadmaps' tracker, 2026-12-17). A server-rendered style attribute is
// dropped by a Content Security Policy without 'unsafe-inline' styles, so with inlineStyle={false} the server HTML has
// none: the layout is in data-* for the consumer's stylesheet. The default still writes the inline style.

const root = (body: string) => /<div[^>]*>/.exec(body)?.[0] ?? "";

describe("layout without a style attribute, server render", () => {
    test("FlexStack inlineStyle={false}", () => {
        const { body } = render(FlexStack, {
            props: {
                inlineStyle: false,
                direction: "row",
                gap: "md",
                align: "center",
                justify: "space-between",
                children: snippet,
            },
        });
        const tag = root(body);
        expect(tag).toContain('class="flex-stack');
        expect(tag).not.toMatch(/\sstyle=/);
        expect(tag).toContain('data-direction="row"');
        expect(tag).toContain('data-gap="md"');
        expect(tag).toContain('data-align="center"');
        expect(tag).toContain('data-justify="space-between"');
    });

    test("Grid inlineStyle={false}", () => {
        const { body } = render(Grid, {
            props: { inlineStyle: false, columns: "cards", gap: "md", children: snippet },
        });
        const tag = root(body);
        expect(tag).toContain('class="grid');
        expect(tag).not.toMatch(/\sstyle=/);
        expect(tag).toContain('data-columns="cards"');
        expect(tag).toContain('data-gap="md"');
    });

    test("the default is unchanged: an inline style and no data-gap", () => {
        const flex = root(render(FlexStack, { props: { children: snippet } }).body);
        expect(flex).toContain('style="display: flex; flex-direction: column; gap: 1rem;"');
        expect(flex).not.toContain("data-gap");
        const grid = root(render(Grid, { props: { columns: 3, children: snippet } }).body);
        expect(grid).toMatch(
            /style="display: grid; grid-template-columns: repeat\(3, minmax\(0, 1fr\)\); gap: 1rem;"/,
        );
        expect(grid).not.toContain("data-gap");
    });
});
