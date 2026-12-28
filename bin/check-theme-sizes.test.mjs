// Exercise the actual CLI on a private checkout with two made-up themes.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";

// Text gzip cannot shrink away, so a test can grow a file by a known amount.
const noise = (bytes) => {
    let seed = 7;
    let text = "";
    while (text.length < bytes) text += String.fromCharCode(33 + ((seed = (seed * 48271) % 2147483647) % 90));
    return text;
};

function fixture(t, themes = { light: noise(4000), dark: noise(4000) }) {
    const root = mkdtempSync(join(tmpdir(), "lily-theme-sizes-"));
    t.after(() => rmSync(root, { recursive: true, force: true }));
    mkdirSync(join(root, "bin"));
    mkdirSync(join(root, "themes"));
    copyFileSync(new URL("check-theme-sizes", import.meta.url), join(root, "bin/check-theme-sizes"));
    for (const [slug, css] of Object.entries(themes)) writeFileSync(join(root, "themes", slug + ".css"), css);
    const run = (...args) =>
        spawnSync(process.execPath, [join(root, "bin/check-theme-sizes"), ...args], { encoding: "utf8" });
    const table = () => readFileSync(join(root, "theme-sizes.tsv"), "utf8");
    const theme = (slug, css) => writeFileSync(join(root, "themes", slug + ".css"), css);
    return { root, run, table, theme };
}

test("--update records each theme's bytes and gzip bytes, and the check then passes", (t) => {
    const { run, table } = fixture(t);
    assert.equal(run("--update").status, 0);
    const lines = table().trimEnd().split("\n");
    assert.equal(lines[0], "theme\tbytes\tgzip bytes");
    assert.deepEqual(lines.slice(1).map((line) => line.split("\t")[0]), ["dark", "light"]);
    assert.equal(lines[1].split("\t")[1], "4000");
    assert.ok(Number(lines[1].split("\t")[2]) > 1000);
    assert.equal(run().status, 0);
});

test("a theme that grows past the budget fails, and --update records it", (t) => {
    const { run, table, theme } = fixture(t);
    run("--update");
    const before = table();
    theme("dark", noise(8000));
    const failed = run();
    assert.equal(failed.status, 1);
    assert.match(failed.stderr, /dark: gzip size grew from \d+ to \d+ bytes/);
    assert.equal(table(), before);
    assert.equal(run("--update").status, 0);
    assert.notEqual(table(), before);
    assert.equal(run().status, 0);
});

test("a small rise passes", (t) => {
    const { run, theme } = fixture(t);
    run("--update");
    theme("dark", noise(4200));
    assert.equal(run().status, 0);
});

test("a theme with no row, and a row with no theme, both fail", (t) => {
    const { root, run, theme } = fixture(t);
    run("--update");
    theme("new", "a{}");
    const added = run();
    assert.equal(added.status, 1);
    assert.match(added.stderr, /new: no row in theme-sizes.tsv/);
    rmSync(join(root, "themes/new.css"));
    rmSync(join(root, "themes/light.css"));
    const removed = run();
    assert.equal(removed.status, 1);
    assert.match(removed.stderr, /light: recorded, but themes\/light.css does not exist/);
});

test("a missing or damaged table fails", (t) => {
    const { root, run } = fixture(t);
    assert.equal(run().status, 1);
    writeFileSync(join(root, "theme-sizes.tsv"), "theme\tbytes\tgzip bytes\ndark\tmany\t5\n");
    const damaged = run();
    assert.equal(damaged.status, 1);
    assert.match(damaged.stderr, /theme-sizes.tsv line 2/);
});
