import { defineConfig, devices } from "@playwright/test";
import { E2E_HOST, e2ePort, e2eURL } from "./e2e-port";

// Fewer Firefox workers when bin/ci finds the machine busy (tasks.md P74-T3). Applied with .map() so each project stays on
// one line, as bin/generate-browser-support and bin/generate-core read them.
const busy = <P extends { name: string }>(project: P): P =>
    project.name === "firefox" && process.env.LILY_CI_FIREFOX_WORKERS
        ? { ...project, workers: Number(process.env.LILY_CI_FIREFOX_WORKERS) }
        : project;

const port = e2ePort();

// Specs that also run in Firefox and WebKit (P18-T1). visual-regression joined 2026-11-19 (P38-T6): each engine keeps
// its own baselines, named by Playwright with the project and the platform. The administration-screen compositions
// (searchable-checklist to lists-and-loading) joined 2026-12-17 (tasks.md P96-T33, P96-T36).
const crossEngineSpecs =
    /(responsive|clinical-reflow|summary-list-pairing|table-cell-words|focus-obscured|accessibility|axe-catalog|overflow-navigation|wheel-picker-theme|time-wheels|patient-banner|healthcare-pages|clinic-pages|patient-dashboard|motion-recipes|visual-regression|timeout-dialog|immunization-coverage|community-visits|booking-change|report-a-streetlight|fieldwork|volunteering|election-information|funding|registration|referral-pathway|chat-interface|rail-nav|overlay-focus|search-clear|multilingual-preview|speech-separators)\.spec\.ts$/;
    /(responsive|clinical-reflow|summary-list-pairing|table-cell-words|focus-obscured|accessibility|axe-catalog|overflow-navigation|wheel-picker-theme|time-wheels|patient-banner|healthcare-pages|clinic-pages|patient-dashboard|motion-recipes|visual-regression|timeout-dialog|immunization-coverage|community-visits|booking-change|report-a-streetlight|fieldwork|volunteering|election-information|funding|registration|referral-pathway|chat-interface|rail-nav|overlay-focus|search-clear|multilingual-preview|searchable-checklist|people-picker|page-header-and-sticky-footer|app-shell|record-comparison|unsaved-changes|change-summary|lists-and-loading)\.spec\.ts$/;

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
    // subset (P18-T1): the responsive sweep, Focus Not Obscured (2.4.11), the
    // axe baseline, the full axe catalog, the overflow-navigation case and the
    // wheel-picker theme layout (P26-T2), since scroll padding is per engine,
    // and the visual-regression baseline (P38-T6).
    // Run one engine with `npx playwright test --project=firefox`.
    projects: [
        { name: "chromium", use: { ...devices["Desktop Chrome"] } },
        { name: "firefox", use: { ...devices["Desktop Firefox"] }, testMatch: crossEngineSpecs },
        { name: "webkit", use: { ...devices["Desktop Safari"] }, testMatch: crossEngineSpecs },
        // Moving a Kanban card by touch (P81-T1) on a phone-sized WebKit with touch; Chromium runs it with touch emulation.
        {
            name: "webkit-touch",
            use: { ...devices["iPhone 15"] },
            testMatch: /task-board\.spec\.ts$/,
        },
    ].map(busy),
    webServer: {
        command: `pnpm build && pnpm preview --host ${E2E_HOST} --port ${port} --strictPort`,
        url: `${e2eURL(port)}/`,
        reuseExistingServer: !process.env.CI,
        timeout: 180_000,
    },
});
