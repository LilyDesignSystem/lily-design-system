// Every top-level module is shipped or tested as production code unless it is a test runner,
// fixture or configuration file. A module with no imports still belongs in the denominator.
import { readdirSync } from "node:fs";

const tooling = new Set([
    "aria-baseline.ts",
    "benchmarks.bench.ts",
    "blazor-module-page.mjs",
    "clinical-transitions.ts",
    "coverage-sources.mjs",
    "declaration-imports.mjs",
    "fast-check-seed.setup.ts",
    "stryker.config.mjs",
    "vitest.bench.config.ts",
    "vitest.config.ts",
]);

export function sharedSources(dir) {
    return readdirSync(dir).filter(
        (file) => /\.(ts|[cm]?js)$/.test(file) && !/\.(test|d)\./.test(file) && !tooling.has(file),
    );
}
