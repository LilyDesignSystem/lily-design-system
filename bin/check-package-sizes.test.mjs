// Exercise the actual CLI with a private registry-free checkout and npm stand-in.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import {
    copyFileSync,
    mkdirSync,
    mkdtempSync,
    readFileSync,
    rmSync,
    symlinkSync,
    utimesSync,
    writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import test from "node:test";

const header = "package\tpacked bytes\tunpacked bytes\n";
const name = "@lilydesignsystem/sample";
const dir = "lily-design-system-sample";
const initial = header + name + "\t300\t500\n";
const pack = { name, size: 400, unpackedSize: 600, files: [{ path: "package.json" }] };

function fixture(t) {
    const root = mkdtempSync(join(tmpdir(), "lily-sizes-"));
    t.after(() => rmSync(root, { recursive: true, force: true }));
    mkdirSync(join(root, "bin"));
    copyFileSync(
        new URL("check-package-sizes", import.meta.url),
        join(root, "bin/check-package-sizes"),
    );
    const write = (file, text) => {
        mkdirSync(dirname(join(root, file)), { recursive: true });
        writeFileSync(join(root, file), text, { mode: 0o755 });
    };
    write("package-sizes.tsv", initial);
    write(dir + "/package.json", JSON.stringify({ name }));
    write(
        "bin/npm",
        `#!/usr/bin/env node
const fs = require("node:fs");
const pkg = JSON.parse(fs.readFileSync("package.json"));
if (process.argv.slice(2).join(" ") !== "pack --dry-run --json --ignore-scripts") process.exit(2);
if (pkg.name.endsWith("/angular") && !process.cwd().endsWith("/dist")) process.exit(3);
if (pkg.name !== "${name}") {
    console.log(JSON.stringify([{ ...${JSON.stringify(pack)}, name: pkg.name }]));
} else {
    console.log(process.env.OUTPUT);
    process.exitCode = Number(process.env.STATUS);
}
`,
    );
    const table = () => readFileSync(join(root, "package-sizes.tsv"), "utf8");
    function run({
        output = JSON.stringify([pack]),
        status = 0,
        update = false,
        ci = false,
        missing = false,
        only,
    } = {}) {
        const result = spawnSync(
            process.execPath,
            [
                "bin/check-package-sizes",
                ...(update ? ["--update"] : []),
                ...(only ? ["--only", only] : []),
            ],
            {
                cwd: root,
                encoding: "utf8",
                env: {
                    ...process.env,
                    PATH: missing
                        ? join(root, "missing")
                        : join(root, "bin") + ":" + process.env.PATH,
                    CI: ci ? "true" : "",
                    OUTPUT: output,
                    STATUS: String(status),
                },
            },
        );
        return { status: result.status, log: result.stdout + result.stderr };
    }
    return { root, write, run, table };
}

test("failed npm commands cannot supply sizes, even with valid JSON on stdout", (t) => {
    const { run, table } = fixture(t);
    for (const options of [{ status: 23 }, { missing: true }]) {
        for (const update of [false, true]) {
            const { status, log } = run({ ...options, update });
            assert.equal(status, 1, log);
            assert.ok(log.includes(name), log);
            assert.match(log, /npm pack.*(23|ENOENT)/);
            assert.equal(table(), initial);
        }
    }
});

test("malformed output cannot partially replace the records of a successful sibling", (t) => {
    const { run, write, table } = fixture(t);
    write(
        "lily-design-system-other/package.json",
        JSON.stringify({ name: "@lilydesignsystem/other" }),
    );
    for (const output of [
        "truncated",
        "[]",
        "{}",
        JSON.stringify([pack, pack]),
        ...[
            { name: "other" },
            { size: 0 },
            { size: 1.5 },
            { unpackedSize: "600" },
            { files: [] },
            { files: [{}] },
        ].map((overrides) => JSON.stringify([{ ...pack, ...overrides }])),
    ]) {
        const { status, log } = run({ output, update: true });
        assert.equal(status, 1, log);
        assert.ok(log.includes(name), log);
        assert.match(log, /npm pack/);
        assert.equal(table(), initial);
    }
});

test("a missing build is skippable locally, but zero measurements cannot pass CI or update records", (t) => {
    const { run, write, table } = fixture(t);
    write(dir + "/package.json", JSON.stringify({ name, files: ["./dist/index.js"] }));
    const local = run();
    assert.equal(local.status, 0, local.log);
    assert.match(local.log, /1 without a build skipped/);
    assert.equal(run({ ci: true }).status, 1);
    assert.equal(run({ update: true }).status, 1);
    assert.equal(table(), initial);
    write(dir + "/dist/index.js", "export {}");
    assert.equal(run({ ci: true }).status, 0);
});

test("measure an Angular build in dist and retain the baseline of an unbuilt sibling", (t) => {
    const { run, write, table } = fixture(t);
    write(dir + "/ng-package.json", "{}");
    write(dir + "/package.json", JSON.stringify({ name: "@lilydesignsystem/angular" }));
    write(dir + "/dist/package.json", JSON.stringify({ name: "@lilydesignsystem/angular" }));
    write("lily-design-system-unbuilt/package.json", JSON.stringify({ name, files: ["dist"] }));
    const result = run({ update: true, ci: true });
    assert.equal(result.status, 0, result.log);
    assert.equal(table(), header + "@lilydesignsystem/angular\t400\t600\n" + name + "\t300\t500\n");
});

test("recording a larger package cannot approve publishing its development files", (t) => {
    const { run, table } = fixture(t);
    const large = { ...pack, size: 3000, unpackedSize: 6000 };
    const output = JSON.stringify([{ ...large, files: [{ path: "dist/widget.test.ts" }] }]);
    for (const update of [false, true]) {
        const result = run({ update, output });
        assert.equal(result.status, 1, result.log);
        assert.match(result.log, /widget.test.ts/);
        assert.equal(table(), initial);
    }
    assert.equal(run({ output: JSON.stringify([large]) }).status, 1);
    assert.equal(run({ update: true, output: JSON.stringify([large]) }).status, 0);
    assert.equal(table(), header + name + "\t3000\t6000\n");
});

test("a dist prefix in a filename does not make it an unbuilt package", (t) => {
    const { run, write } = fixture(t);
    write(dir + "/package.json", JSON.stringify({ name, files: ["distribution.js"] }));
    const result = run({ ci: true });
    assert.equal(result.status, 0, result.log);
    assert.match(result.log, /1 packages measured, 0 without a build skipped/);
});

const built = JSON.stringify({ name, files: ["dist"] });
const age = (path, seconds) => utimesSync(path, seconds, seconds);

test("--update records no build older than its sources; documents and tests do not age one", (t) => {
    const { root, write, run, table } = fixture(t);
    write(dir + "/package.json", built);
    write(dir + "/src/widget.ts", "export {}");
    write(dir + "/dist/widget.js", "export {}");
    for (const file of ["package.json", "src/widget.ts"]) age(join(root, dir, file), 1000);
    age(join(root, dir, "dist/widget.js"), 2000);
    write(dir + "/CHANGELOG.md", "newer");
    write(dir + "/src/widget.test.ts", "newer");
    assert.equal(run({ update: true }).status, 0);
    age(join(root, dir, "src/widget.ts"), 3000);
    write("package-sizes.tsv", initial);
    const stale = run({ update: true });
    assert.equal(stale.status, 1, stale.log);
    assert.match(stale.log, /older than src\/widget\.ts/);
    assert.equal(table(), initial);
    // Checking still works, and only --update refuses.
    assert.equal(run().status, 0);
});

test("--update records no linked build", (t) => {
    const { root, write, run, table } = fixture(t);
    write(dir + "/package.json", built);
    write("elsewhere/widget.js", "export {}");
    symlinkSync(join(root, "elsewhere"), join(root, dir, "dist"));
    const result = run({ update: true });
    assert.equal(result.status, 1, result.log);
    assert.match(result.log, /symbolic link/);
    assert.equal(table(), initial);
});

test("--only records the packages named and leaves a stale sibling's row alone", (t) => {
    const { root, write, run, table } = fixture(t);
    write(dir + "/package.json", built);
    write(dir + "/src/widget.ts", "export {}");
    write(dir + "/dist/widget.js", "export {}");
    age(join(root, dir, "dist/widget.js"), 1000);
    write(
        "lily-design-system-other/package.json",
        JSON.stringify({ name: "@lilydesignsystem/other" }),
    );
    assert.equal(run({ update: true }).status, 1);
    for (const only of ["@lilydesignsystem/other", "lily-design-system-other"]) {
        const result = run({ update: true, only });
        assert.equal(result.status, 0, result.log);
        assert.equal(
            table(),
            header + "@lilydesignsystem/other\t400\t600\n" + name + "\t300\t500\n",
        );
    }
    const unknown = run({ update: true, only: "nothing" });
    assert.equal(unknown.status, 2, unknown.log);
    assert.match(unknown.log, /names no published package: nothing/);
});
