// P101-T1. Run the CLI with a fixed inventory and offline scanner responses.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import {
    copyFileSync,
    mkdirSync,
    mkdtempSync,
    realpathSync,
    readFileSync,
    rmSync,
    writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";

const clean = JSON.stringify({ advisories: {} });
const advisory = (severity) =>
    JSON.stringify({ advisories: { 7: { module_name: "example", severity, title: "sample" } } });

function fixture(t) {
    const root = realpathSync(mkdtempSync(join(tmpdir(), "lily-audit-")));
    t.after(() => rmSync(root, { recursive: true, force: true }));
    const write = (path, text) => writeFileSync(join(root, path), text, { mode: 0o755 });
    for (const dir of ["bin", "web", "native/src"]) mkdirSync(join(root, dir), { recursive: true });
    copyFileSync(new URL("./security-audit", import.meta.url), join(root, "bin/security-audit"));
    write("web/package.json", '{"name":"web"}');
    write("web/pnpm-lock.yaml", "");
    const project = "native/src/Core.csproj";
    write(project, "<Project><PackageId>Core</PackageId></Project>");
    write("bin/git", `#!/bin/sh\necho ${project}\n`);
    write(
        "bin/pnpm",
        `#!/bin/sh
case " $* " in
    *" --prod "*) echo "$PROD"; exit "$PROD_EXIT" ;;
    *) echo "$ALL"; exit "$ALL_EXIT" ;;
esac
`,
    );
    write(
        "bin/dotnet",
        `#!/bin/sh
case " $* " in *" ${project} "*"--format json"*) ;; *) exit 2 ;; esac
echo "$NUGET_WARNING" >&2
echo "$NUGET"
exit "$NUGET_EXIT"
`,
    );
    const nuget = (fields) =>
        JSON.stringify({ version: 1, projects: [{ path: join(root, project), ...fields }] });
    function run(env = {}, ...args) {
        const summary = join(root, "summary");
        writeFileSync(summary, "");
        const result = spawnSync(process.execPath, ["bin/security-audit", ...args], {
            cwd: root,
            encoding: "utf8",
            env: {
                PATH: join(root, "bin"),
                GITHUB_STEP_SUMMARY: summary,
                PROD: clean,
                ALL: clean,
                NUGET: nuget({}),
                PROD_EXIT: "0",
                ALL_EXIT: "0",
                NUGET_EXIT: "0",
                ...env,
            },
        });
        assert.ifError(result.error);
        const report = readFileSync(summary, "utf8");
        assert.ok(report.length > 0, result.stdout + result.stderr);
        assert.ok(result.stdout.includes(report));
        return { ...result, report };
    }
    return { root, run, nuget, write };
}

function incomplete(result, target) {
    assert.equal(result.status, 1, result.stdout);
    assert.doesNotMatch(result.stdout, /security-audit: OK/);
    assert.match(result.report, /incomplete/i);
    assert.match(result.report, target);
}

test("a missing pnpm cannot pass even at the critical threshold", (t) => {
    const { root, run } = fixture(t);
    rmSync(join(root, "bin/pnpm"));
    const result = run({ LILY_AUDIT_JOBS: "-1" }, "--fail-on", "critical", "web");
    incomplete(result, /web/);
    assert.match(result.report, /pnpm.*ENOENT/);
    assert.doesNotMatch(result.report, /1 npm lockfiles and 0 NuGet projects audited/);
});

test("reject failed, malformed and incomplete pnpm reports in either scope", (t) => {
    const { run, write } = fixture(t);
    for (const env of [
        { PROD: "broken" },
        { ALL: "" },
        { PROD: "{}" },
        { PROD: '{"error":"offline","advisories":{}}' },
        { ALL: '{"advisories":{"1":{}}}' },
        { PROD_EXIT: "1" },
        { ALL: advisory("low"), ALL_EXIT: "2" },
    ])
        incomplete(run(env, "web"), /web/);
    write("web/package.json", "{");
    incomplete(run({}, "web"), /web/);
});

test("a clean scan succeeds and pnpm advisory exits respect scope and threshold", (t) => {
    const { run } = fixture(t);
    const result = run();
    assert.equal(result.status, 0, result.stdout + result.stderr);
    assert.match(result.report, /1 npm lockfiles and 1 NuGet projects audited/);
    const dev = run({ ALL: advisory("critical"), ALL_EXIT: "1" }, "web");
    assert.equal(dev.status, 0, dev.stderr);
    assert.match(dev.report, /example/);
    const moderate = {
        PROD: advisory("moderate"),
        PROD_EXIT: "1",
        ALL: advisory("moderate"),
        ALL_EXIT: "1",
    };
    assert.equal(run(moderate, "web").status, 0);
    const failed = run(moderate, "--fail-on", "moderate", "web");
    assert.equal(failed.status, 1);
    assert.match(failed.report, /Failing \(1\)/);
    assert.doesNotMatch(failed.report, /incomplete/i);
});

test("failed dotnet is visible alongside findings, even after a clean-looking report", (t) => {
    const { root, run, nuget } = fixture(t);
    const result = run({ PROD: advisory("high"), PROD_EXIT: "1", NUGET_EXIT: "1" });
    incomplete(result, /native\/src\/Core.csproj/);
    assert.match(result.report, /example/);
    for (const NUGET of ["", "{}", '{"version":1,"projects":[]}', nuget({ frameworks: [{}] })])
        incomplete(run({ NUGET }, "native"), /Core.csproj/);
    incomplete(run({ NUGET_WARNING: "warning NU1900" }, "native"), /Core.csproj/);
    rmSync(join(root, "bin/dotnet"));
    incomplete(run({}, "native"), /dotnet.*ENOENT/);
});

test("a directory selects nested NuGet projects, and an empty selection fails", (t) => {
    const { run, nuget } = fixture(t);
    const result = run({}, "native");
    assert.equal(result.status, 0, result.stdout + result.stderr);
    assert.match(result.report, /0 npm lockfiles and 1 NuGet projects audited/);
    for (const group of ["topLevelPackages", "transitivePackages"]) {
        const NUGET = nuget({
            frameworks: [
                {
                    framework: "net11.0",
                    [group]: [
                        {
                            id: "Library",
                            resolvedVersion: "1.0",
                            vulnerabilities: [
                                { severity: "High", advisoryurl: "https://example.org/advisory" },
                            ],
                        },
                    ],
                },
            ],
        });
        const failed = run({ NUGET }, "native");
        assert.equal(failed.status, 1);
        assert.match(failed.report, /Library 1.0/);
        assert.doesNotMatch(failed.report, /incomplete/i);
    }
    incomplete(run({}, "web", "missing"), /missing/);
});
