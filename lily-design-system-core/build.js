#!/usr/bin/env node
// Builds dist/ from the modules in ../shared, their one source. The list is this package's exports: a module joins core
// when two helper packages of one framework use it, since that is when an application would otherwise bundle it twice.
// Nothing is copied into this directory; shared/ keeps the modules' tests.
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const stage = join(here, ".src");
const dist = join(here, "dist");
const manifest = JSON.parse(readFileSync(join(here, "package.json"), "utf-8"));
const modules = Object.keys(manifest.exports)
    .filter((path) => path !== "./package.json")
    .map((path) => path.slice(2));

for (const dir of [stage, dist]) rmSync(dir, { recursive: true, force: true });
mkdirSync(stage);
try {
    for (const name of modules) {
        const source = readFileSync(join(here, "..", "shared", name + ".ts"), "utf-8");
        // Node needs the extension; a module may import only modules that are in core too.
        const text = source.replace(/(\bfrom\s+")([^"]+)(")/g, (all, before, path, after) => {
            const target = path.replace(/^\.\//, "").replace(/\.js$/, "");
            if (!path.startsWith("./") || !modules.includes(target))
                throw new Error(name + " imports " + path + ", which is not in core");
            return before + "./" + target + ".js" + after;
        });
        writeFileSync(join(stage, name + ".ts"), text);
    }
    const flags =
        "--target es2023 --module nodenext --lib esnext,dom,dom.iterable --strict --skipLibCheck --declaration";
    const tsc = join(here, "node_modules", "typescript", "bin", "tsc");
    writeFileSync(
        join(stage, "env.d.ts"),
        "declare const process: { env: Record<string, string | undefined> };\n",
    );
    writeFileSync(join(stage, "package.json"), '{ "type": "module" }\n');
    execFileSync(
        process.execPath,
        [
            tsc,
            "--ignoreConfig",
            ...flags.split(" "),
            "--rootDir",
            stage,
            "--outDir",
            dist,
            ...["env.d", ...modules].map((name) => join(stage, name + ".ts")),
        ],
        { stdio: "inherit" },
    );
} finally {
    rmSync(stage, { recursive: true, force: true });
}
console.log("build.js: built " + modules.length + " modules into dist/");
