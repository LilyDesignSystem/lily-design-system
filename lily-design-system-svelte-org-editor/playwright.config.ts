import { defineConfig, devices } from "@playwright/test";
import { E2E_HOST, e2ePort, e2eURL, e2eWorkers } from "./e2e-port";

// Fewer Firefox workers when bin/ci finds the machine busy (tasks.md P74-T3). Applied with .map() so each project stays on
// one line, as bin/generate-browser-support and bin/generate-core read them.
const busy = <P extends { name: string }>(project: P): P =>
    project.name === "firefox" && process.env.LILY_CI_FIREFOX_WORKERS
        ? { ...project, workers: Number(process.env.LILY_CI_FIREFOX_WORKERS) }
        : project;

const port = e2ePort();

// Real-browser checks: undo / redo through the editing pipeline differs per engine.
export default defineConfig({
    testDir: "./e2e",
    workers: e2eWorkers(),
    testMatch: "*.spec.ts",
    // In CI an HTML report, and the trace of a failed test: CI uploads both when a job fails (tasks.md P50-T21).
    reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "list",
    use: { baseURL: e2eURL(port), trace: "retain-on-failure" },
    projects: [
        { name: "chromium", use: { ...devices["Desktop Chrome"] } },
        { name: "firefox", use: { ...devices["Desktop Firefox"] } },
        { name: "webkit", use: { ...devices["Desktop Safari"] } },
    ].map(busy),
    webServer: {
        command: `npx vite --config e2e/vite.config.js --host ${E2E_HOST} --port ${port} --strictPort`,
        url: `${e2eURL(port)}/`,
        reuseExistingServer: true,
        timeout: 60_000,
    },
});
