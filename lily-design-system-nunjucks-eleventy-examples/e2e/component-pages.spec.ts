import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { checkComponentPage } from "./component-page-check";

// One page test per component, generated from the root canonical
// components.tsv rather than one hand-kept spec file per slug: the
// per-slug files drifted (285 components had none; 18 tested slugs that
// had left the catalog and 404ed), and a catalog change now updates
// this suite without anyone touching it.

const here = path.dirname(fileURLToPath(import.meta.url));
const componentsTsv = path.resolve(here, "..", "..", "components.tsv");

const slugs = readFileSync(componentsTsv, "utf-8")
    .split("\n")
    .filter((line) => line.trim().length > 0)
    .map((line) => line.split("\t")[0]);

test("the catalog is not empty", () => {
    expect(slugs.length).toBeGreaterThan(0);
});

// One test and one visit per page (tasks.md P72-T11): the status and the heading are checked on the same load, with the
// slug in the test's title and a distinct message for each failure. Two tests per slug loaded every page twice.
for (const slug of slugs) {
    test(`component page: ${slug}`, async ({ page }) => {
        await checkComponentPage(page, slug);
    });
}
