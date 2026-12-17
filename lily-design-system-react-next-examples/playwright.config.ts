import { defineConfig, devices } from "@playwright/test";
import { E2E_HOST, e2ePort, e2eURL } from "./e2e-port";

// Fewer Firefox workers when bin/ci finds the machine busy (tasks.md P74-T3). Applied with .map() so each project stays on
// one line, as bin/generate-browser-support and bin/generate-core read them.
const busy = <P extends { name: string }>(project: P): P =>
    project.name === "firefox" && process.env.LILY_CI_FIREFOX_WORKERS
        ? { ...project, workers: Number(process.env.LILY_CI_FIREFOX_WORKERS) }
        : project;

const port = e2ePort();

// Specs that also run in Firefox and WebKit (P18-T1).
// The civic and healthcare journeys ported from the SvelteKit app run there in all three engines, and here too.
const crossEngineSpecs =
    /(responsive|focus-obscured|accessibility|immunization-coverage|community-visits|booking-change|report-a-streetlight|fieldwork|volunteering|election-information|funding|registration|referral-pathway|timeout-dialog|chat-interface|rail-nav|sortable-priorities|speech-separators|searchable-checklist|people-picker|page-header-and-sticky-footer|app-shell|record-comparison|unsaved-changes|change-summary|lists-and-loading)\.spec\.ts$/;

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
    // Chromium runs every spec. Firefox and WebKit run the cross-engine
    // subset (P18-T1): the responsive sweep, Focus Not Obscured (2.4.11) and
    // the axe baseline. Run one engine with
    // `npx playwright test --project=firefox`.
    projects: [
        { name: "chromium", use: { ...devices["Desktop Chrome"] } },
        { name: "firefox", use: { ...devices["Desktop Firefox"] }, testMatch: crossEngineSpecs },
        { name: "webkit", use: { ...devices["Desktop Safari"] }, testMatch: crossEngineSpecs },
    ].map(busy),
    webServer: {
        command: `pnpm next build && pnpm next start -H ${E2E_HOST} -p ${port}`,
        url: `${e2eURL(port)}/`,
        reuseExistingServer: !process.env.CI,
        timeout: 240_000,
    },
});
