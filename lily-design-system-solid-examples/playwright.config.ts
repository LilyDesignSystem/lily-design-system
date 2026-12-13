import { defineConfig, devices } from "@playwright/test";
import { E2E_HOST, e2ePort, e2eURL } from "./e2e-port";

// Fewer Firefox workers when bin/ci finds the machine busy (tasks.md P74-T3). Applied with .map() so each project stays on
// one line, as bin/generate-browser-support and bin/generate-core read them.
const busy = <P extends { name: string }>(project: P): P =>
    project.name === "firefox" && process.env.LILY_CI_FIREFOX_WORKERS
        ? { ...project, workers: Number(process.env.LILY_CI_FIREFOX_WORKERS) }
        : project;

const port = e2ePort();

// Specs that also run in Firefox and WebKit: the responsive sweep, the axe baseline, and the composed pages ported from the
// SvelteKit app, which run in all three engines there and in the React app. Of the navigation patterns, rail-nav runs in all three, as in SvelteKit.
const crossEngineSpecs =
    /(responsive|accessibility|funding|election-information|registration|volunteering|referral-pathway|booking-change|fieldwork|community-visits|immunization-coverage|report-a-streetlight|handover|ward-board|flow-board|results-inbox|observations-chart|find-patient|patient-summary|chat-interface|rail-nav)\.spec\.ts$/;

export default defineConfig({
    testDir: "./e2e",
    fullyParallel: true,
    workers: process.env.LILY_CI_WORKERS ? Number(process.env.LILY_CI_WORKERS) : undefined,
    forbidOnly: !!process.env.CI,
    retries: process.env.CI ? 2 : 0,
    // In CI an HTML report beside the annotations: bin/ci uploads it, with the traces, when a job fails (tasks.md P50-T21).
    reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "list",
    use: {
        baseURL: e2eURL(port),
        trace: "on-first-retry",
    },
    projects: [
        { name: "chromium", use: { ...devices["Desktop Chrome"] } },
        { name: "firefox", use: { ...devices["Desktop Firefox"] }, testMatch: crossEngineSpecs },
        { name: "webkit", use: { ...devices["Desktop Safari"] }, testMatch: crossEngineSpecs },
    ].map(busy),
    webServer: {
        command: `pnpm vite build && pnpm vite preview --host ${E2E_HOST} --port ${port} --strictPort`,
        url: `${e2eURL(port)}/`,
        reuseExistingServer: !process.env.CI,
        timeout: 240_000,
    },
});
