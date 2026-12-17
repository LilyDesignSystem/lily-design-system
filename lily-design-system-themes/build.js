#!/usr/bin/env node
// Packages the canonical root themes/*.css into this package's dist/.
// The root themes/ directory (not this package) is the canonical
// source — see AGENTS/theme.md and bin/sync, which rsyncs the same
// files into every example app's static assets. This script is the
// npm-publish equivalent of that rsync: it never edits a theme, only
// copies it.
//
// It also writes each theme's split entries (tasks.md P96-T3, P96-T10),
// dist/{slug}/{entry}.css, cut from the full theme by entries.js, and
// dist/entries.json, the entries with their prerequisites and the
// cascade layers. bin/check-theme-entries checks the split and the size
// table, entry-sizes.tsv, that bin/generate-theme-entries writes.

import {
    readdirSync,
    readFileSync,
    writeFileSync,
    mkdirSync,
    copyFileSync,
    rmSync,
    existsSync,
} from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { manifest, splitTheme } from "./entries.js";

const here = dirname(fileURLToPath(import.meta.url));
const src = join(here, "..", "themes");
const dist = join(here, "dist");

if (existsSync(dist)) rmSync(dist, { recursive: true });
mkdirSync(dist, { recursive: true });

const files = readdirSync(src).filter((f) => f.endsWith(".css"));
if (files.length === 0) {
    throw new Error(`no .css files found in ${src}`);
}
const slugs = readFileSync(join(here, "..", "components.tsv"), "utf-8")
    .trim()
    .split("\n")
    .slice(1)
    .map((line) => line.split("\t")[0]);
let written = 0;
for (const file of files) {
    copyFileSync(join(src, file), join(dist, file));
    const slug = file.slice(0, -4);
    mkdirSync(join(dist, slug));
    for (const [name, text] of splitTheme(readFileSync(join(src, file), "utf-8"), slugs, slug)
        .entries) {
        writeFileSync(join(dist, slug, name + ".css"), text);
        written++;
    }
}
writeFileSync(join(dist, "entries.json"), JSON.stringify(manifest(), null, 2) + "\n");

console.log(
    `build.js: copied ${files.length} theme stylesheets and wrote ${written} split entries into dist/`,
);
