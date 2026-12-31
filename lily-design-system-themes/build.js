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
import { sheets } from "./sheets.js";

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

// One component sheet, and a small theme.css for each theme that uses it (sheets.js).
const shared = JSON.parse(readFileSync(join(src, "shared", "themes.json"), "utf-8"));
for (const [path, text] of sheets(
    (slug) => readFileSync(join(src, slug + ".css"), "utf-8"),
    shared,
))
    writeFileSync(join(dist, path), text);

// The slicer, for an application's own build (slice.js needs only the parser in entries.js).
for (const file of ["slice.js", "entries.js"]) copyFileSync(join(here, file), join(dist, file));

// Theme-agnostic preference rules (data-text-size 10-step scale + data-motion="reduce"),
// extracted verbatim from the shared section pinned across all 74 themes so apps using
// TextSizePicker / MotionPicker can load them independently of any theme stylesheet.
const lightCss = readFileSync(join(src, "light.css"), "utf-8");
const prefStart = lightCss.indexOf(
    "/* ============================================================================\n * Text size and motion preferences",
);
const prefEnd = lightCss.indexOf(
    "\n/* ============================================================================\n * Forced colours",
    prefStart,
);
if (prefStart < 0 || prefEnd < 0) {
    throw new Error(
        "could not locate Text size and motion preferences section in themes/light.css",
    );
}
const preferencesCss =
    "/* Lily Design System — theme-agnostic text-size and motion preference rules.\n" +
    " * Extracted from themes/light.css (pinned identical across all 74 themes). */\n\n" +
    lightCss.slice(prefStart, prefEnd).trim() +
    "\n";
writeFileSync(join(dist, "preferences.css"), preferencesCss);

console.log(
    `build.js: copied ${files.length} theme stylesheets, wrote ${written} split entries and preferences.css into dist/`,
);
