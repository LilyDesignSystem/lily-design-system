import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import {
    cpSync,
    existsSync,
    mkdirSync,
    mkdtempSync,
    readFileSync,
    rmSync,
    writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

const manifest = JSON.parse(readFileSync(new URL("package.json", import.meta.url), "utf-8"));
const paths = Object.keys(manifest.exports).filter((path) => path !== "./package.json");

test("core has no dependencies", () => {
    assert.equal(manifest.dependencies, undefined);
    assert.equal(manifest.peerDependencies, undefined);
});

for (const path of paths)
    test(
        path + " loads by its package name in Node, with every export of its source and its types",
        async () => {
            const name = path.slice(2);
            const built = await import("@lilydesignsystem/core/" + name);
            const source = readFileSync(
                new URL("../shared/" + name + ".ts", import.meta.url),
                "utf-8",
            );
            const values = [
                ...source.matchAll(/^export (?:async )?(?:function|const|class) (\w+)/gm),
            ].map((m) => m[1]);
            assert.ok(values.length > 0);
            assert.deepEqual(Object.keys(built).sort(), values.sort());
            assert.ok(existsSync(new URL("dist/" + name + ".d.ts", import.meta.url)));
        },
    );

test("development warnings still depend on the application's build", () => {
    const text = readFileSync(new URL("dist/dev-warning.js", import.meta.url), "utf-8");
    assert.match(text, /process\.env\.NODE_ENV/);
});

test("a package that depends on core gets a re-export, and any other package the copy", () => {
    const top = mkdtempSync(join(tmpdir(), "lily-core-"));
    try {
        const put = (path, text) => {
            mkdirSync(join(top, path, ".."), { recursive: true });
            writeFileSync(join(top, path), text);
        };
        const script = new URL("../bin/sync-shared-modules", import.meta.url).pathname;
        mkdirSync(join(top, "bin"));
        cpSync(script, join(top, "bin/sync-shared-modules"));
        put("lily-design-system-core/package.json", JSON.stringify(manifest));
        put("shared/direction.ts", "export const a = 1;\n");
        put("shared/other.ts", "export const b = 1;\n");
        put(
            "lily-design-system-x/package.json",
            '{"dependencies":{"@lilydesignsystem/core":"^0.1.0"}}',
        );
        put("lily-design-system-y/package.json", "{}");
        for (const p of ["x", "y"])
            for (const m of ["direction", "other"]) put(`lily-design-system-${p}/${m}.ts`, "old");
        // It stops at its list of explicit targets, which this small tree does not have; the packages come first.
        try {
            execFileSync("python3", [join(top, "bin/sync-shared-modules")], { stdio: "ignore" });
        } catch {}
        const read = (path) => readFileSync(join(top, path), "utf-8");
        assert.match(
            read("lily-design-system-x/direction.ts"),
            /^export \* from "@lilydesignsystem\/core\/direction";$/m,
        );
        assert.equal(read("lily-design-system-x/other.ts"), "export const b = 1;\n");
        assert.equal(read("lily-design-system-y/direction.ts"), "export const a = 1;\n");
    } finally {
        rmSync(top, { recursive: true, force: true });
    }
});
