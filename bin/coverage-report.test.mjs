// Exercise the CLI in a small checkout. No dependency installation or real coverage run.
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";

function helpers(framework) {
    return execFileSync("bin/list-helper-packages", [framework], {
        cwd: new URL("../", import.meta.url),
        encoding: "utf8",
    })
        .trim()
        .split("\n")
        .map((name) => name.replace(/^lily-design-system-/, ""));
}
const blazorHelpers = helpers("blazor");
const svelteHelpers = helpers("svelte");
const reactHelpers = helpers("react");
const vueHelpers = helpers("vue");
const solidHelpers = helpers("solid");
const htmlHelpers = helpers("html");
const webComponentsHelpers = helpers("web-components");
const alpineHelpers = helpers("alpine");
const angularHelpers = helpers("angular");
const nunjucksHelpers = helpers("nunjucks");

function fakeCoverlet(root, write) {
    for (const key of ["blazor-headless", "blazor-headless-identifiers", ...blazorHelpers])
        mkdirSync(join(root, "lily-design-system-" + key));
    write(
        "bin/dotnet",
        `#!/bin/sh
set -eu
test "$1" = test
test "$4" = --results-directory
test "$6" = --
assembly=$(basename "$2" .Tests.csproj)
test "$7" = "DataCollectionRunSettings.DataCollectors.DataCollector.Configuration.Include=[$assembly]*"
echo "$2" >> ../projects
cat > "$5/coverage.cobertura.xml" <<EOF
<coverage lines-covered="4" lines-valid="5" branches-covered="1" branches-valid="2">
  <packages><package name="$assembly" /></packages>
</coverage>
EOF
`,
    );
}

function fixture(t) {
    const root = mkdtempSync(join(tmpdir(), "lily-floor-"));
    t.after(() => rmSync(root, { recursive: true, force: true }));
    const write = (file, contents) => writeFileSync(join(root, file), contents, { mode: 0o755 });
    const read = (file) => readFileSync(join(root, file), "utf8");
    mkdirSync(join(root, "bin"));
    copyFileSync(new URL("./coverage-report", import.meta.url), join(root, "bin/coverage-report"));
    for (const name of [
        "shared",
        ...svelteHelpers.map((slug) => "lily-design-system-" + slug),
        ...reactHelpers.map((slug) => "lily-design-system-" + slug),
        ...vueHelpers.map((slug) => "lily-design-system-" + slug),
        ...solidHelpers.map((slug) => "lily-design-system-" + slug),
        ...htmlHelpers.map((slug) => "lily-design-system-" + slug),
        ...webComponentsHelpers.map((slug) => "lily-design-system-" + slug),
        ...alpineHelpers.map((slug) => "lily-design-system-" + slug),
        ...angularHelpers.map((slug) => "lily-design-system-" + slug),
        ...nunjucksHelpers.map((slug) => "lily-design-system-" + slug),
        ...[
            "svelte",
            "react",
            "solid",
            "vue",
            "web-components",
            "angular",
            "nunjucks",
            "alpine",
        ].flatMap((key) => [
            "lily-design-system-" + key + "-headless",
            "lily-design-system-" + key + "-headless-identifiers",
        ]),
    ]) {
        for (const dir of ["components", "node_modules/@vitest/coverage-v8", "node_modules/.bin"])
            mkdirSync(join(root, name, dir), { recursive: true });
        if (name.endsWith("-headless") || name.endsWith("-headless-identifiers")) {
            write(name + "/index.js", "");
        }
        const short = name.replace(/^lily-design-system-/, "");
        if (svelteHelpers.includes(short)) {
            write(name + "/package.json", "{}");
            write(
                name + (name.endsWith("locale-translations") ? "/loader.ts" : "/Widget.svelte"),
                "",
            );
        } else if (reactHelpers.includes(short) || solidHelpers.includes(short)) {
            write(name + "/package.json", "{}");
            write(name + (name.endsWith("locale-translations") ? "/loader.ts" : "/Widget.tsx"), "");
        } else if (vueHelpers.includes(short)) {
            write(name + "/package.json", "{}");
            write(name + (name.endsWith("locale-translations") ? "/loader.ts" : "/Widget.vue"), "");
        } else if (
            htmlHelpers.includes(short) ||
            webComponentsHelpers.includes(short) ||
            alpineHelpers.includes(short) ||
            angularHelpers.includes(short) ||
            nunjucksHelpers.includes(short)
        ) {
            write(name + "/package.json", "{}");
            write(name + (name.endsWith("locale-translations") ? "/loader.ts" : "/widget.ts"), "");
        }
        write(
            name + "/node_modules/.bin/vitest",
            `#!/usr/bin/env node
const fs = require("node:fs");
const args = process.argv.slice(2);
fs.appendFileSync("../args", JSON.stringify(args) + "\\n");
const dir = args.find(a => a.startsWith("--coverage.reportsDirectory=")).split("=")[1];
fs.mkdirSync(dir, { recursive: true });
const summary = JSON.parse(fs.readFileSync("../summary.json", "utf8"));
const source = ["Widget.svelte", "Widget.tsx", "Widget.vue", "widget.ts", "loader.ts", "index.js"].find(file => fs.existsSync(file));
if (source) {
    summary[require("node:path").resolve(source)] = summary["component.ts"];
    delete summary["component.ts"];
}
fs.writeFileSync(dir + "/coverage-summary.json", JSON.stringify(summary));
`,
        );
    }
    copyFileSync(
        new URL("../shared/coverage-sources.mjs", import.meta.url),
        join(root, "shared/coverage-sources.mjs"),
    );
    write("args", "");
    write("coverage-floor.tsv", "shared\t1\t0\nreact-headless\t1\t0\n");
    const metric = { total: 5, covered: 4 };
    function summary(lines = metric) {
        const branches = { total: 0, covered: 0 };
        const total = { lines, branches, functions: metric, statements: metric };
        write("summary.json", JSON.stringify({ total, "component.ts": total }));
    }
    summary();
    const invoke = (...args) =>
        spawnSync(process.execPath, ["bin/coverage-report", ...args], {
            cwd: root,
            env: { ...process.env, PATH: join(root, "bin") + ":" + process.env.PATH },
            encoding: "utf8",
        });
    const run = (...args) => invoke("--floor-only", ...args);
    return { root, invoke, run, write, read, summary };
}

test("CI measures every package in the floor exactly once", () => {
    const floor = readFileSync(new URL("../coverage-floor.tsv", import.meta.url), "utf8");
    const workflow = readFileSync(new URL("../.github/workflows/ci.yml", import.meta.url), "utf8");
    // The runners are listed in bin/affected-jobs, which picks the ones a change needs (tasks.md P85-T28).
    const groups = createRequire(import.meta.url)("./affected-jobs").COVERAGE.flatMap((suites) =>
        suites.split(","),
    );
    const keys = floor
        .split("\n")
        .filter((row) => row && !row.startsWith("#"))
        .map((row) => row.split("\t")[0]);
    assert.deepEqual(groups.sort(), keys.sort());
    assert.deepEqual(
        keys.filter((key) => key.startsWith("blazor-")),
        ["blazor-headless", "blazor-headless-identifiers", ...blazorHelpers].sort(),
    );
    assert.deepEqual(
        keys.filter((key) => key.startsWith("svelte-")),
        ["svelte-headless", "svelte-headless-identifiers", ...svelteHelpers].sort(),
    );
    assert.deepEqual(
        keys.filter((key) => key.startsWith("react-")),
        ["react-headless", "react-headless-identifiers", ...reactHelpers].sort(),
    );
    assert.deepEqual(
        keys.filter((key) => key.startsWith("vue-")),
        ["vue-headless", "vue-headless-identifiers", ...vueHelpers].sort(),
    );
    assert.deepEqual(
        keys.filter((key) => key.startsWith("solid-")),
        ["solid-headless", "solid-headless-identifiers", ...solidHelpers].sort(),
    );
    assert.deepEqual(
        keys.filter((key) => key.startsWith("html-")),
        [...htmlHelpers].sort(),
    );
    assert.deepEqual(
        keys.filter((key) => key.startsWith("web-components-")),
        [
            "web-components-headless",
            "web-components-headless-identifiers",
            ...webComponentsHelpers,
        ].sort(),
    );
    assert.deepEqual(
        keys.filter((key) => key.startsWith("alpine-")),
        ["alpine-headless", "alpine-headless-identifiers", ...alpineHelpers].sort(),
    );
    assert.deepEqual(
        keys.filter((key) => key.startsWith("angular-")),
        ["angular-headless", "angular-headless-identifiers", ...angularHelpers].sort(),
    );
    assert.deepEqual(
        keys.filter((key) => key.startsWith("nunjucks-")),
        ["nunjucks-headless", "nunjucks-headless-identifiers", ...nunjucksHelpers].sort(),
    );
    assert.ok(workflow.includes("contains(matrix.suites, 'blazor-')"));
});

test("updating the floor never writes a regression, even with a new package", (t) => {
    const { root, invoke, write, read } = fixture(t);
    fakeCoverlet(root, write);
    mkdirSync(join(root, "docs"));
    mkdirSync(join(root, "node_modules/.bin"), { recursive: true });
    write("node_modules/.bin/prettier", "#!/bin/sh\ncat\n");
    write("bin/pnpm", '#!/bin/sh\ntest "$1" = build\n');
    write("shared/loader.ts", "");
    const original = "blazor-headless\t1\t0\n";
    write("coverage-floor.tsv", original);
    write("docs/coverage.md", "previous");
    const regression = invoke("--update-floor");
    assert.equal(regression.status, 1);
    assert.match(regression.stderr, /blazor-headless: 1 uncovered branches, above/);
    assert.equal(read("coverage-floor.tsv"), original);
    assert.equal(read("docs/coverage.md"), "previous");
    write("coverage-floor.tsv", "blazor-headless\t2\t1\n");
    const improvement = invoke("--update-floor");
    assert.equal(improvement.status, 0, improvement.stderr);
    assert.match(read("coverage-floor.tsv"), /blazor-headless\t1\t1\n/);
    assert.match(read("coverage-floor.tsv"), /web-components-headless\t1\t0\n/);
    // The shared loaders have their own floors but their duplicates must add no lines.
    assert.match(read("coverage-floor.tsv"), /svelte-locale-translations\t1\t0\n/);
    assert.match(read("coverage-floor.tsv"), /react-locale-translations\t1\t0\n/);
    assert.match(read("coverage-floor.tsv"), /vue-locale-translations\t1\t0\n/);
    assert.match(read("coverage-floor.tsv"), /solid-locale-translations\t1\t0\n/);
    assert.match(read("coverage-floor.tsv"), /html-locale-translations\t1\t0\n/);
    assert.match(read("coverage-floor.tsv"), /web-components-locale-translations\t1\t0\n/);
    assert.match(read("coverage-floor.tsv"), /angular-locale-translations\t1\t0\n/);
    assert.match(read("coverage-floor.tsv"), /nunjucks-locale-translations\t1\t0\n/);
    const suites = read("coverage-floor.tsv")
        .split("\n")
        .filter((row) => row && !row.startsWith("#"));
    const unique = suites.length - 8;
    assert.ok(
        read("docs/coverage.md").includes(
            `(${(4 * unique).toLocaleString("en")} of ${(5 * unique).toLocaleString("en")})`,
        ),
    );
    assert.match(read("docs/coverage.md"), /80\.0%/);
    assert.match(read("docs/coverage-badge.svg"), /coverage: 80%/);
});

test("filtered Svelte helpers build local dependencies once and measure only shipped sources", (t) => {
    const { run, write, read } = fixture(t);
    const calendar = "lily-design-system-svelte-calendar/";
    const manifest = JSON.stringify({
        peerDependencies: { "@lilydesignsystem/svelte-headless": "*" },
        dependencies: { "@lilydesignsystem/svelte-date-time-picker": "*" },
    });
    write(calendar + "package.json", manifest);
    write("lily-design-system-svelte-gantt-chart/package.json", manifest);
    write("bin/pnpm", '#!/bin/sh\ntest "$1" = build || exit 1\nbasename "$PWD" >> ../built\n');
    write("coverage-floor.tsv", "svelte-calendar\t1\t0\nsvelte-gantt-chart\t1\t0\n");
    write("shared/dates.ts", "export {}");
    write(calendar + "dates.ts", "export {}");
    for (const name of [
        "Widget.test.ts",
        "Widget.test.svelte",
        "WidgetTestHost.svelte",
        "playwright.config.ts",
        "render.bench.ts",
        "e2e-port.ts",
        "Widget.stories.ts",
    ])
        write(calendar + name, "");
    const result = run("--only", "svelte-calendar,svelte-gantt-chart");
    assert.equal(result.status, 0, result.stderr);
    assert.deepEqual(read("built").trim().split("\n"), [
        "lily-design-system-svelte-headless",
        "lily-design-system-svelte-date-time-picker",
    ]);
    const args = JSON.parse(read("args").split("\n")[0]);
    assert.deepEqual(
        args.filter((a) => a.startsWith("--coverage.include=")),
        ["--coverage.include=Widget.svelte"],
    );
    write(calendar + "dates.ts", "export const drift = true;");
    const missing = run("--only", "svelte-calendar");
    assert.equal(missing.status, 1);
    assert.match(missing.stderr, /coverage omitted dates\.ts/);
});

test("transitive local helper dependencies build in topological order", (t) => {
    const { run, write, read } = fixture(t);
    write(
        "lily-design-system-svelte-picker-bar/package.json",
        JSON.stringify({
            dependencies: { "@lilydesignsystem/svelte-link-picker": "*" },
        }),
    );
    write(
        "lily-design-system-svelte-link-picker/package.json",
        JSON.stringify({
            peerDependencies: { "@lilydesignsystem/svelte-headless": "*" },
        }),
    );
    write("bin/pnpm", '#!/bin/sh\ntest "$1" = build || exit 1\nbasename "$PWD" >> ../built\n');
    write("coverage-floor.tsv", "svelte-picker-bar\t1\t0\n");
    const result = run("--only", "svelte-picker-bar");
    assert.equal(result.status, 0, result.stderr);
    assert.deepEqual(read("built").trim().split("\n"), [
        "lily-design-system-svelte-headless",
        "lily-design-system-svelte-link-picker",
    ]);
});

test("Blazor measures the requested assembly alone, even when helpers reference other projects", (t) => {
    const { root, run, write, read } = fixture(t);
    fakeCoverlet(root, write);
    write("coverage-floor.tsv", "blazor-calendar\t1\t1\n");
    const result = run("--only", "blazor-calendar");
    assert.equal(result.status, 0, result.stderr);
    assert.equal(read("projects"), "tests/LilyDesignSystem.Blazor.Calendar.Tests.csproj\n");
    for (const packages of [
        "",
        '<package name="LilyBlazorHeadless" />',
        '<package name="LilyDesignSystem.Blazor.Calendar" /><package name="LilyBlazorHeadless" />',
    ]) {
        write(
            "bin/dotnet",
            `#!/bin/sh
echo '<coverage lines-covered="4" lines-valid="5" branches-covered="1" branches-valid="2">${packages}</coverage>' > "$5/coverage.cobertura.xml"
`,
        );
        const invalid = run("--only", "blazor-calendar");
        assert.equal(invalid.status, 1);
        assert.match(
            invalid.stderr,
            /expected coverage of LilyDesignSystem\.Blazor\.Calendar alone/,
        );
    }
});

test("invalid filters and conflicting modes never measure or update anything", (t) => {
    const { run, read } = fixture(t);
    for (const args of [
        ["--only="],
        ["--only", "shared,"],
        ["--only", "unknown"],
        ["--only", "shared", "--update-floor"],
        ["--only", "shared", "--typo"],
    ]) {
        assert.equal(run(...args).status, 2, args.join(" "));
    }
    assert.equal(read("args"), "");
});

test("a filtered run needs only its catalog and excludes identical shared copies", (t) => {
    const { run, read, write } = fixture(t);
    for (const name of ["quantity-edit.ts", "different.ts"]) write("shared/" + name, "export {}");
    write("lily-design-system-react-headless/components/quantity-edit.ts", "export {}");
    write("lily-design-system-react-headless/components/different.ts", "export const drift = 1");
    const result = run("--only=react-headless");
    assert.equal(result.status, 0, result.stderr);
    assert.match(result.stdout, /React headless/);
    assert.doesNotMatch(result.stdout, /all three|every package/);
    const args = JSON.parse(read("args"));
    assert.ok(args.includes("--coverage.include=components/**/*.{ts,tsx}"));
    assert.ok(args.includes("--coverage.exclude=components/quantity-edit.ts"));
    assert.ok(!args.includes("--coverage.exclude=components/different.ts"));
});

test("a floor catches lost coverage, and a gain is a notice unless gains are strict", (t) => {
    const { run, write } = fixture(t);
    write("coverage-floor.tsv", "shared\t0\t0\n");
    const loss = run("--only", "shared");
    assert.equal(loss.status, 1);
    assert.match(loss.stderr, /above the floor/);
    write("coverage-floor.tsv", "shared\t2\t0\n");
    const gain = run("--only", "shared");
    assert.equal(gain.status, 0, gain.stderr);
    assert.match(gain.stdout, /coverage gain.*shared: 1 uncovered lines, below the floor of 2/);
    const strict = run("--only", "shared", "--strict-gains");
    assert.equal(strict.status, 1);
    assert.match(strict.stderr, /below the floor/);
    // A gain in one package does not excuse a loss in another.
    write("coverage-floor.tsv", "shared\t2\t0\nreact-headless\t0\t0\n");
    const both = run("--only", "shared,react-headless");
    assert.equal(both.status, 1);
    assert.match(both.stderr, /react-headless: 1 uncovered lines, above the floor of 0/);
    assert.doesNotMatch(both.stderr, /shared/);
});

test("strict gains apply to a check, not to a refresh", (t) => {
    const { invoke } = fixture(t);
    assert.equal(invoke("--strict-gains").status, 2);
});

test("a green total cannot hide a never-imported production module", (t) => {
    const { run, write } = fixture(t);
    write("shared/never-imported.ts", "export const missed = () => 17;");
    write("shared/example.test.ts", "export {};");
    const result = run("--only", "shared");
    assert.equal(result.status, 1);
    assert.match(result.stderr, /shared coverage omitted never-imported\.ts/);
    assert.doesNotMatch(result.stderr, /example\.test\.ts/);
});

test("malformed floors and missing or impossible counts cannot pass", (t) => {
    const { run, write, summary } = fixture(t);
    const valid = "shared\t1\t0\n";
    for (const floor of ["shared\tNaN\t0\n", "shared\t1\n", valid + valid]) {
        write("coverage-floor.tsv", floor);
        const result = run("--only", "shared");
        assert.equal(result.status, 1);
        assert.match(result.stderr, /coverage-floor.tsv/);
    }
    write("coverage-floor.tsv", valid);
    for (const lines of [{ total: 5 }, { total: 0, covered: 0 }, { total: 4, covered: 5 }]) {
        summary(lines);
        const result = run("--only", "shared");
        assert.equal(result.status, 1);
        assert.match(result.stderr, /invalid.*lines/i);
    }
});

test("a runner that writes nothing cannot reuse a previous successful summary", (t) => {
    const { run, write } = fixture(t);
    const first = run("--only", "shared");
    assert.equal(first.status, 0, first.stderr);
    write("shared/node_modules/.bin/vitest", "#!/bin/sh\nexit 0\n");
    const stale = run("--only", "shared");
    assert.equal(stale.status, 1);
    assert.match(stale.stderr, /shared.*no coverage summary/);
});

test("aggregate counts cannot hide missing, invalid or inconsistent file metrics", (t) => {
    const { run, write, read } = fixture(t);
    const { total } = JSON.parse(read("summary.json"));
    for (const files of [
        {},
        { "component.ts": {} },
        { "component.ts": { ...total, lines: { covered: 6, total: 5 } } },
        { "component.ts": { ...total, branches: { covered: 0, total: 1 } } },
        { "component.ts": { ...total, statements: { covered: 3, total: 5 } } },
    ]) {
        write("summary.json", JSON.stringify({ total, ...files }));
        const result = run("--only", "react-headless");
        assert.equal(result.status, 1, JSON.stringify(files));
        assert.match(result.stderr, /react-headless.*(file|coverage)/);
    }
});
