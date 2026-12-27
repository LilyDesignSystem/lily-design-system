// P101-T4, T7–T8. Run the real scripts in a temporary checkout with recording clients.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import test from "node:test";

function fixture(t) {
    const root = mkdtempSync(join(tmpdir(), "lily-release-"));
    t.after(() => rmSync(root, { recursive: true, force: true }));
    const file = (name) => join(root, name);
    const write = (name, contents) => writeFileSync(file(name), contents, { mode: 0o755 });
    const read = (name) => readFileSync(file(name), "utf8");
    mkdirSync(file("bin"));
    for (const name of [
        "publish-headless",
        "publish-helpers",
        "publish-options",
        "check-registry-versions",
        "release-holds.json",
    ]) {
        const source = new URL(name, import.meta.url);
        copyFileSync(source, file("bin/" + name));
    }
    write(
        "bin/list-helper-packages",
        '#!/bin/sh\ncase " $* " in *" svelte "*) echo lily-design-system-svelte-theme-picker;; esac\n',
    );
    for (const tool of ["pnpm", "npm", "dotnet"])
        write(
            "bin/" + tool,
            `#!/bin/sh
echo "${tool} $PWD $*" >> "$LOG"
`,
        );
    const run = (script, args = [], env = {}) => {
        write("log", "");
        const r = spawnSync(file("bin/" + script), args, {
            cwd: root,
            encoding: "utf8",
            env: {
                PATH: file("bin") + ":" + process.env.PATH,
                LOG: file("log"),
                GITHUB_ACTIONS: "true",
                NUGET_API_KEY: "fixture",
                ...env,
            },
        });
        assert.ifError(r.error);
        return { status: r.status, output: r.stdout + r.stderr, log: read("log") };
    };
    return { file, write, read, run };
}

test("dispatch routes both workflow examples before login, in dry and real mode", (t) => {
    const { file, write, run } = fixture(t);
    for (const [target, short] of [
        ["headless", "svelte-headless"],
        ["helpers", "svelte-theme-picker"],
    ]) {
        const dir = "lily-design-system-" + short;
        mkdirSync(file(dir + "/node_modules"), { recursive: true });
        write(dir + "/package.json", JSON.stringify({ name: short, version: "1.0.0" }));
        const opts = run("publish-options", [], { ONLY_INPUT: dir, TARGET_INPUT: "both" });
        assert.equal(opts.status, 0, opts.output);
        assert.match(opts.output, new RegExp("^target=" + target + "$", "m"));
        const options = Object.fromEntries(
            opts.output
                .trim()
                .split("\n")
                .map((line) => line.split("=")),
        );
        assert.equal(options.only, "--only " + dir);
        assert.equal(
            run("publish-options", [], { ONLY_INPUT: dir, NUGET_INPUT: "true" }).status,
            2,
        );
        for (const dry of [true, false]) {
            const r = run("publish-" + options.target, [
                ...(dry ? ["--dry-run"] : []),
                ...options.only.split(" "),
            ]);
            assert.equal(r.status, 0, r.output);
            assert.equal(
                r.log.split("\n").filter((line) => line.includes(" publish ")).length,
                1,
                r.log,
            );
            assert.equal(r.log.includes("--dry-run"), dry);
        }
        assert.equal(
            run("publish-options", [], {
                ONLY_INPUT: dir,
                TARGET_INPUT: target === "helpers" ? "headless" : "helpers",
            }).status,
            2,
        );
    }
});

test("contradictory selectors are refused before any client runs", (t) => {
    const { run } = fixture(t);
    for (const [name, args] of [
        ["headless", ["--nuget-only", "--npm-only"]],
        ["helpers", ["--npm-only", "--nuget-only"]],
        ["helpers", ["--nuget-only", "--only", "lily-design-system-svelte-theme-picker"]],
    ]) {
        const r = run("publish-" + name, args);
        assert.equal(r.status, 2, r.output);
        assert.equal(r.log, "");
    }
});

test("changelog exceptions never control MAUI pushes or registry alerts", async (t) => {
    const { run, file, write } = fixture(t);
    const dir = "lily-design-system-maui";
    const { report, releaseHolds } = await import(
        pathToFileURL(file("bin/check-registry-versions"))
    );
    for (const held of [true, false]) {
        if (!held) write("bin/release-holds.json", "{}");
        for (const exception of [false, true]) {
            write(
                "bin/check-package-metadata.changelog-allow.json",
                JSON.stringify(exception ? { [dir]: "docs" } : {}),
            );
            const r = run("publish-headless", ["--only", dir]);
            assert.equal(r.status, 0, r.output);
            assert.equal(r.log.includes("nuget push"), !held, r.log);
            const missing = await report([{ file: dir + "/Core.csproj", version: "1" }], {
                days: 1,
                now: 864000000,
                held: releaseHolds(),
                versionsOf: async () => [],
                setAt: () => 0,
            });
            assert.equal(missing.overdue.length, held ? 0 : 1);
        }
    }
});
