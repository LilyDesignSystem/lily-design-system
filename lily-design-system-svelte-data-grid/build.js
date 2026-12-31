#!/usr/bin/env node
// Build `dist/` with svelte-package.
//
// The package keeps a flat layout (runtime source, tests, docs and
// config all at the root), and svelte-package copies *everything* in its
// input directory into the output with no ignore mechanism. So stage
// only the runtime source files into a throwaway `.svelte-package-src/`,
// run svelte-package against that, emit to `dist/`, then delete the
// staging dir. "Runtime source" = the `.ts` and `.svelte` files that are
// not tests, config, or Storybook stories.

import { execFileSync } from "node:child_process";
import * as fs from "node:fs";
import * as path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.dirname(fileURLToPath(import.meta.url));
const stageDir = path.join(root, ".svelte-package-src");
const distDir = path.join(root, "dist");

const sveltePackageBin = path.join(
    root,
    "node_modules",
    ".bin",
    process.platform === "win32" ? "svelte-package.cmd" : "svelte-package",
);

/** Is this a runtime source file we want in the published package? */
function isRuntimeSource(name) {
    if (name.endsWith(".test.ts") || name.endsWith(".spec.ts")) return false;
    if (name.includes(".stories.")) return false;
    if (name.endsWith(".config.ts")) return false;
    if (name.endsWith(".bench.ts") || name === "e2e-port.ts") return false;
    if (name.endsWith("TestHost.svelte")) return false;
    // A test harness component (Name.test.svelte) is a test too.
    if (name.endsWith(".test.svelte")) return false;
    return name.endsWith(".ts") || name.endsWith(".svelte");
}

fs.rmSync(stageDir, { recursive: true, force: true });
fs.mkdirSync(stageDir, { recursive: true });

const runtimeFiles = fs
    .readdirSync(root, { withFileTypes: true })
    .filter((entry) => entry.isFile() && isRuntimeSource(entry.name))
    .map((entry) => entry.name);

for (const file of runtimeFiles) {
    fs.copyFileSync(path.join(root, file), path.join(stageDir, file));
}

try {
    execFileSync(sveltePackageBin, ["-i", stageDir, "-o", distDir], {
        cwd: root,
        stdio: "inherit",
    });
} finally {
    fs.rmSync(stageDir, { recursive: true, force: true });
    // svelte-package writes d.ts to a `.svelte-kit/__package__` temp dir.
    fs.rmSync(path.join(root, ".svelte-kit"), { recursive: true, force: true });
}

// svelte-package 4 writes runtime files to dist/src and declarations to dist/types. The published paths are dist/ itself
// (tasks.md P102-T3), and other packages, the tests and consumers' tools read them there, so put both back: the two trees mirror
// each other, so relative imports still hold. Its warning that an export "does not exist" is about its own layout; ignore it.
for (const part of ["src", "types"]) {
    const from = path.join(distDir, part);
    for (const file of fs.readdirSync(from, { recursive: true })) {
        const source = path.join(from, file);
        if (!fs.statSync(source).isFile()) continue;
        // Name.d.svelte.ts is the same declaration as Name.svelte.d.ts, the name the exports use.
        const target = path.join(distDir, file.replace(/\.d\.svelte\.ts$/, ".svelte.d.ts"));
        if (fs.existsSync(target)) throw new Error(`two built files would be ${target}`);
        fs.mkdirSync(path.dirname(target), { recursive: true });
        fs.renameSync(source, target);
    }
    fs.rmSync(from, { recursive: true });
}

// Write the whole name of each file that a built module or declaration imports. The sources leave out ".js", which Vite allows;
// webpack and Node, reading a package with "type": "module", do not (tasks.md P73-T2).
for (const file of fs.readdirSync(distDir, { recursive: true })) {
    if (!/\.(js|svelte|d\.ts)$/.test(file)) continue;
    const end = file.endsWith(".d.ts") ? ".d.ts" : ".js";
    const at = path.join(distDir, file);
    const text = fs.readFileSync(at, "utf8");
    const named = text.replace(
        /(\bfrom\s*|\bimport\s*\(?\s*)(["'])(\.{1,2}\/[^"'\n]+)\2/g,
        (all, before, quote, to) =>
            !/\.(js|svelte|json)$/.test(to) && fs.existsSync(path.join(path.dirname(at), to + end))
                ? `${before}${quote}${to}.js${quote}`
                : all,
    );
    if (named !== text) fs.writeFileSync(at, named);
}

console.log(`built dist (${runtimeFiles.join(", ")})`);
