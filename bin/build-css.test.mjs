// bin/build-css keeps the rules that a page of the named components can match, unchanged (tasks.md P22-T14). That a page looks
// the same is tested in a browser: lily-design-system-html-css-js-examples/e2e/css-slice.spec.ts.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { stripComments } from "../lily-design-system-themes/entries.js";
import { sheets } from "../lily-design-system-themes/sheets.js";
import { canMatch, classNames, sliceCss } from "../lily-design-system-themes/slice.js";

const run = (...args) =>
    spawnSync(process.execPath, [fileURLToPath(new URL("build-css", import.meta.url)), ...args], {
        encoding: "utf8",
    });
const has =
    (...names) =>
    (name) =>
        names.includes(name);

test("a selector matches when each class it needs is there", () => {
    assert.ok(canMatch(".a > .b", has("a", "b")));
    assert.ok(!canMatch(".a > .b", has("a")));
    assert.ok(canMatch(".x, .a", has("a")));
    assert.ok(canMatch(":where(.x, .a):hover", has("a")));
    assert.ok(!canMatch(":where(.x, .y):hover", has("a")));
    assert.ok(!canMatch(".a:has(> .x)", has("a")));
});

test("a class that is only excluded, or in an attribute, is not needed", () => {
    assert.ok(canMatch(".a:not(.x)", has("a")));
    assert.ok(canMatch('[class$="-button"]:not(.x)', has()));
    assert.ok(canMatch('.a[href=".x"]', has("a")));
    assert.ok(canMatch("h1", has()));
});

test("whole rules stay or go, with their groups and the keyframes they use", () => {
    const css = `@layer base, lily;
@layer lily {
    .card, .dialog { color: red; }
    @media (hover: hover) { .dialog:hover { color: blue; } }
    .card-title { animation: spin 1s; }
    @keyframes spin { to { rotate: 1turn; } }
    @keyframes fade { to { opacity: 0; } }
}
@scope (.dialog) to (.card) { p { margin: 0; } }
`;
    const cut = sliceCss(css, ["card"]);
    assert.match(cut, /@layer base, lily;/);
    assert.match(cut, /\.card, \.dialog \{ color: red; \}/);
    assert.match(cut, /\.card-title/);
    assert.match(cut, /@keyframes spin/);
    assert.doesNotMatch(cut, /hover|fade|@scope/);
    assert.equal(sliceCss(css, ["card", "dialog"]).match(/@scope|hover:/g).length, 2);
    assert.deepEqual([...classNames(css)].sort(), ["card", "card-title", "dialog"]);
});

test("all the classes together keep every rule", () => {
    const read = (file) => readFileSync(new URL("../themes/" + file, import.meta.url), "utf8");
    const files = sheets((slug) => read(slug + ".css"), JSON.parse(read("shared/themes.json")));
    const full = files.get("components.css");
    const count = (css) => css.match(/\{/g).length;
    assert.equal(count(sliceCss(full, classNames(full))), count(stripComments(full)));
});

test("the command writes the themes first, brings a demonstration's parts, and is much smaller", () => {
    const { status, stdout, stderr } = run(
        "--components",
        "accordion-nav",
        "--themes",
        "light,dark",
    );
    assert.equal(status, 0, stderr);
    assert.ok(stdout.indexOf('[data-theme="dark"]') < stdout.indexOf(".accordion-list"));
    assert.ok(stdout.length < 90000, String(stdout.length));
    assert.doesNotMatch(stdout, /\.gantt-chart-bar/);
});

test("a name that is not a component, or a theme with its own rules, is refused", () => {
    assert.match(run("--components", "buton").stderr, /buton/);
    assert.equal(run("--components", "button", "--themes", "nope").status, 2);
    assert.equal(run().status, 2);
});
