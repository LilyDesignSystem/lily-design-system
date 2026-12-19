import { defineConfig } from "vitest/config";

// The shared modules' tests, run in place (tasks.md P35-T3). The packages run their copies too; this runner
// exists so StrykerJS can mutate the one source each copy comes from.
export default defineConfig({
    test: {
        maxWorkers: process.env.CI ? undefined : "25%",
        // Node by default (tasks.md P72-T13): most of these modules are pure functions, and a jsdom per file was most of the
        // run. A test file that needs the DOM says so on its first line, `// @vitest-environment jsdom` (29 of 80 today).
        environment: "node",
        include: ["*.test.ts"],
        setupFiles: ["./fast-check-seed.setup.ts"],
        coverage: {
            reporter: ["text", "json-summary"],
            reportsDirectory: "reports/coverage",
            thresholds: {
                lines: 100,
                branches: 100,
                functions: 100,
                statements: 100,
            },
        },
    },
});
