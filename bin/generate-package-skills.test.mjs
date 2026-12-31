// The agent skill in each Svelte package is read from the code (bin/generate-package-skills, tasks.md P88-T2).
import assert from "node:assert/strict";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { test } from "node:test";
import { exportedNames, importsOf, requiredProps, skill } from "./generate-package-skills";

test("the names a barrel exports, renamed, typed and passed on", () => {
    const dir = mkdtempSync(path.join(tmpdir(), "skills-"));
    try {
        writeFileSync(
            path.join(dir, "more.ts"),
            "export function labelsFor() {}\nexport const SIZE = 1;\n",
        );
        writeFileSync(
            path.join(dir, "index.ts"),
            'export { default, default as Grid, type Row } from "./Grid.svelte";\nexport type { Props as GridProps } from "./Grid.svelte";\n// export { Old } from "./old";\nexport * from "./more.js";\n',
        );
        assert.deepEqual([...exportedNames(path.join(dir, "index.ts"))].sort(), [
            "Grid",
            "GridProps",
            "Row",
            "SIZE",
            "default",
            "labelsFor",
        ]);
    } finally {
        rmSync(dir, { recursive: true });
    }
});

test("the names an example imports, from the package and its subpaths only", () => {
    const example = `import Grid, { type Row, cellText as text } from "@x/grid";
import cy from "@x/grid/cy-001";
import { onMount } from "svelte";`;
    assert.deepEqual(importsOf(example, "@x/grid"), [
        { name: "Row", from: "@x/grid" },
        { name: "cellText", from: "@x/grid" },
        { name: "default", from: "@x/grid" },
        { name: "default", from: "@x/grid/cy-001" },
    ]);
});

test("the props that must be given, whatever their types hold", () => {
    const source = `export type Props = {
        /** name: string; in a comment */
        label: string;
        rows: Array<{ id: string; value?: number }>;
        cell?: (row: { id: string }) => string;
        onsave: (values: { a: string; b: string }) => void;
        class?: string;
    } & Rest;`;
    assert.deepEqual(requiredProps(source), ["label", "rows", "onsave"]);
    assert.equal(requiredProps("let x = 1;"), null);
});

test("a skill has a name, a description, the peers to install and the counts", () => {
    const text = skill(
        "grid",
        {
            use: "Adds {components} things. Use when needed.",
            what: "A grid.",
            example: ["code"],
            know: ["Know this."],
        },
        {
            json: { name: "@x/grid", peerDependencies: { "@x/headless": ">=1", svelte: "^5" } },
            required: ["label"],
            subpaths: [],
            counts: { components: 486 },
        },
    );
    assert.match(
        text,
        /^---\nname: lily-svelte-grid\ndescription: Adds 486 things\. Use when needed\.\n---\n/,
    );
    assert.match(text, /npm install @x\/grid @x\/headless\n/);
    assert.match(text, /Required props: `label`\./);
});
