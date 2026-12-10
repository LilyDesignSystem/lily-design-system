// Component tests in a real browser (tasks.md P75-T1): Vitest browser mode, Playwright Chromium.
//
// jsdom has no top layer, no `showModal()`, no Popover API, no `:focus-visible` and no hit testing, so the unit suite
// (vite.config.js) stubs them or skips them. These tests run the same components on the native path. Each test file
// runs twice, with the locale and time zone pinned both times, so a result never depends on the machine it runs on:
// once in en-GB and UTC, once in Arabic and Asia/Kolkata (a right-to-left language, and an offset that is not a whole hour).
//
// Run: pnpm run test:browser
import { svelte } from "@sveltejs/vite-plugin-svelte";
import { playwright } from "@vitest/browser-playwright";
import { defineConfig } from "vitest/config";

// `utcOffsetMinutes` is what the test checks: an engine may report a zone under an older name (Chromium says
// "Asia/Calcutta"), but its offset from UTC cannot differ.
function pinned(name: string, locale: string, timeZone: string, utcOffsetMinutes: number) {
    return {
        browser: "chromium" as const,
        name,
        provider: playwright({ contextOptions: { locale, timezoneId: timeZone } }),
        provide: { pinnedLocale: locale, pinnedUtcOffsetMinutes: utcOffsetMinutes },
    };
}

export default defineConfig({
    plugins: [svelte()],
    test: {
        include: ["browser-tests/**/*.browser.ts"],
        browser: {
            enabled: true,
            headless: true,
            screenshotFailures: false,
            provider: playwright(),
            instances: [
                pinned("en-GB UTC", "en-GB", "UTC", 0),
                pinned("ar Asia/Kolkata", "ar", "Asia/Kolkata", 330),
            ],
        },
    },
});
