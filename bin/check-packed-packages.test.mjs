// bin/check-packed-packages fails for a package that an adopter could not load (tasks.md P73-T2).
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import test from "node:test";

const { imports, matches, modules, problems, published } = createRequire(import.meta.url)(
    "./check-packed-packages",
);

const check = (manifest, files, others) =>
    problems(
        { name: "@lilydesignsystem/sample", ...manifest },
        new Set(Object.keys(files)),
        (file) => files[file],
        others,
    );

test("a sound package has no problems", () => {
    const files = {
        "dist/index.js": 'import { a } from "./a.js";\nimport "react";',
        "dist/a.js": "export const a = 1;",
    };
    assert.deepEqual(
        check({ exports: { ".": "./dist/index.js" }, peerDependencies: { react: "*" } }, files),
        [],
    );
});

test("an exports entry that is not in the package fails, and so does a pattern that matches nothing", () => {
    const files = { "index.js": "" };
    assert.match(
        check({ exports: { ".": "./index.js", "./plugin": "./plugin.js" } }, files)[0],
        /names plugin\.js/,
    );
    assert.match(
        check({ exports: { "./*": { default: "./components/*.js" } } }, files)[0],
        /names components/,
    );
});

test("a missing file fails, and so does a name without its extension outside a bundler's file", () => {
    assert.match(
        check({}, { "index.js": 'export * from "./gone.js";' })[0],
        /imports \.\/gone\.js/,
    );
    assert.match(
        check({}, { "index.js": 'export * from "./a";', "a.js": "" })[0],
        /imports \.\/a,/,
    );
    assert.deepEqual(check({}, { "A.vue": 'import a from "./a";', "a.js": "" }), []);
});

test("an outside package must be named, and another Lily package must export the path", () => {
    assert.match(
        check({}, { "index.js": 'import x from "left-pad";' })[0],
        /left-pad, which package\.json does not name/,
    );
    const core = "@lilydesignsystem/core";
    const others = new Map([[core, { exports: { "./direction": "./dist/direction.js" } }]]);
    const manifest = { dependencies: { [core]: "*" } };
    assert.deepEqual(check(manifest, { "index.js": `import "${core}/direction";` }, others), []);
    assert.match(
        check(manifest, { "index.js": `import "${core}/gone";` }, others)[0],
        /does not export/,
    );
});

test("an import in a comment is not one", () => {
    assert.deepEqual(
        imports('/* import a from "a"; */\n// import b from "b";\nimport c from "c";'),
        ["c"],
    );
});

test("every * of a target stands for the same text", () => {
    assert.ok(matches("dist/*/*.svelte", "dist/Button/Button.svelte"));
    assert.ok(!matches("dist/*/*.svelte", "dist/Button/Badge.svelte"));
});

test("the entries to import are the named JavaScript ones", () => {
    const exports = {
        ".": { types: "./i.d.ts", default: "./i.js" },
        "./*": "./*.js",
        "./a.css": "./a.css",
        "./b": "./b.js",
    };
    assert.deepEqual(modules({ name: "x", exports }), ["x", "x/b"]);
    assert.deepEqual(modules({ name: "x", main: "./i.mjs" }), ["x"]);
});

test("the list has the packages of every kind", () => {
    const names = published().map((p) => p.name);
    for (const name of ["svelte-headless", "angular-filter", "alpine-calendar", "core", "themes"])
        assert.ok(names.includes("@lilydesignsystem/" + name), name);
});
