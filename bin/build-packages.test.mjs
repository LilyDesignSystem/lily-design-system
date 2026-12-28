// bin/build-packages: it builds everything, a package only after what it needs, several at once, and stops on a failure.
// npm is a stub that records when each build starts and ends. Run: node --test bin/build-packages.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import {
    chmodSync,
    existsSync,
    mkdirSync,
    mkdtempSync,
    readFileSync,
    rmSync,
    writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

const tool = path.join(import.meta.dirname, "build-packages");

function fixture(t) {
    const root = mkdtempSync(path.join(tmpdir(), "build-packages-"));
    t.after(() => rmSync(root, { recursive: true, force: true }));
    mkdirSync(path.join(root, "stub"));
    // `npm run build` sleeps a little, so builds that may overlap do; a package named *-broken fails.
    writeFileSync(
        path.join(root, "stub/npm"),
        `#!/bin/sh
name=$(basename "$PWD")
if [ "$1" = install ]; then mkdir node_modules; exit 0; fi
echo "start $name" >> "$LOG"; sleep 0.3; echo "end $name" >> "$LOG"
case "$name" in *-broken) echo "boom from $name"; exit 1 ;; esac
`,
    );
    chmodSync(path.join(root, "stub/npm"), 0o755);
    const add = (name, manifest = {}, config) => {
        mkdirSync(path.join(root, name));
        writeFileSync(path.join(root, name, "package.json"), JSON.stringify(manifest));
        if (config) writeFileSync(path.join(root, name, "tsconfig.lib.json"), config);
        return name;
    };
    const env = {
        ...process.env,
        PATH: `${path.join(root, "stub")}:${process.env.PATH}`,
        LOG: path.join(root, "log"),
    };
    const log = () => readFileSync(path.join(root, "log"), "utf8").trim().split("\n");
    return { root, add, env, log };
}

test("a package waits for what it needs, and unrelated ones build at once", (t) => {
    const { root, add, env, log } = fixture(t);
    const dirs = [
        add("lily-design-system-react-picker-bar", {
            dependencies: { "@lilydesignsystem/react-theme-picker": "^1" },
        }),
        add(
            "lily-design-system-react-theme-picker",
            {},
            '{"paths":{"x":["../lily-design-system-react-headless/dist/index.d.ts"]}}',
        ),
        add("lily-design-system-react-headless"),
        add("lily-design-system-vue-headless"),
    ];
    const out = execFileSync(tool, ["-j", "4", ...dirs], { cwd: root, env, encoding: "utf8" });
    const at = (line) => log().indexOf(line);
    assert.ok(
        at("end lily-design-system-react-headless") <
            at("start lily-design-system-react-theme-picker"),
        "config dist ref",
    );
    assert.ok(
        at("end lily-design-system-react-theme-picker") <
            at("start lily-design-system-react-picker-bar"),
        "dependency",
    );
    assert.ok(
        at("start lily-design-system-vue-headless") < at("end lily-design-system-react-headless"),
        "ran at once",
    );
    assert.match(out, /build-packages: OK \(4 packages, 4 at a time\)/);
    for (const dir of dirs)
        assert.ok(!existsSync(path.join(root, dir, "node_modules")), dir + " kept node_modules");
});

test("a failure exits 1, shows that build's output and starts nothing that needed it", (t) => {
    const { root, add, env, log } = fixture(t);
    const dirs = [
        add("lily-design-system-x-broken"),
        add("lily-design-system-y", { peerDependencies: { "@lilydesignsystem/x-broken": "^1" } }),
    ];
    const run = spawnSync(tool, ["-j", "2", ...dirs], { cwd: root, env, encoding: "utf8" });
    assert.equal(run.status, 1);
    assert.match(run.stdout, /boom from lily-design-system-x-broken/);
    assert.match(run.stderr, /failed: lily-design-system-x-broken; 1 not started/);
    assert.ok(!log().includes("start lily-design-system-y"));
});

test("a dependency cycle is an error, not a silent pass", (t) => {
    const { root, add, env } = fixture(t);
    const dirs = [
        add("lily-design-system-a", { dependencies: { "@lilydesignsystem/b": "^1" } }),
        add("lily-design-system-b", { dependencies: { "@lilydesignsystem/a": "^1" } }),
    ];
    const run = spawnSync(tool, dirs, { cwd: root, env, encoding: "utf8" });
    assert.equal(run.status, 1);
    assert.match(run.stderr, /dependency cycle/);
});
