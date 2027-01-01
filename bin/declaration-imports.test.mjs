// The imports of a built declaration are named so that TypeScript's "nodenext" can follow them (tasks.md P109-T1).
import assert from "node:assert/strict";
import { test } from "node:test";
import { nameImports } from "../shared/declaration-imports.mjs";

const there = new Set(["./cells.d.ts", "./Grid.vue.d.ts", "../parts/index.d.ts", "./index.d.ts"]);
const named = (text) => nameImports(text, (to) => there.has(to));

test("a module, a component, a folder and an import type get their file's name", () => {
    assert.equal(named('export * from "./cells";'), 'export * from "./cells.js";');
    assert.equal(
        named("export { default } from './Grid.vue';"),
        "export { default } from './Grid.vue.js';",
    );
    assert.equal(
        named('import type { P } from "../parts";'),
        'import type { P } from "../parts/index.js";',
    );
    assert.equal(named('export * from ".";'), 'export * from "./index.js";');
    assert.equal(named('type A = import("./cells").A;'), 'type A = import("./cells.js").A;');
});

test("what is already whole, or not in the package, is left alone", () => {
    for (const text of [
        'export * from "./cells.js";',
        'import { ref } from "vue";',
        'export * from "./missing";',
        'const from = "./cells";',
    ])
        assert.equal(named(text), text);
});
