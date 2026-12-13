import fs from "node:fs";
import path from "node:path";

// The catalog and the known axe failures, shared by the two sweeps (tasks.md P72-T16).
export const allow: Record<string, string> = JSON.parse(
    fs.readFileSync(path.join(import.meta.dirname, "axe-sweep.allow.json"), "utf-8"),
);
export const slugs = fs
    .readFileSync(path.join(import.meta.dirname, "../../components.tsv"), "utf-8")
    .split("\n")
    .filter(Boolean)
    .map((line) => line.split("\t")[0]);

// Once 608 pages in one test, where ten minutes was near what a CI runner took (it failed on main and on PR 353 with no
// finding); a batch is about 85 pages now, and the catalog-wide opener test still visits them all.
export const SWEEP_TIMEOUT = 1_200_000;

// Fixed batches (tasks.md P72-T16): the catalog in components.tsv order, cut into BATCHES runs of consecutive slugs, each its
// own test, so Playwright can spread them over workers and over CI shards (`--shard`). A batch's titles carry only its number,
// so a test keeps its name when the catalog grows; its slugs are in the test's annotations.
export const BATCHES = 8;
export const batches = Array.from({ length: BATCHES }, (_, b) =>
    slugs.slice(
        Math.floor((b * slugs.length) / BATCHES),
        Math.floor(((b + 1) * slugs.length) / BATCHES),
    ),
);
