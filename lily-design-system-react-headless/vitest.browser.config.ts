// Component tests in a real browser (tasks.md P75-T1): Vitest browser mode, Playwright Chromium, Firefox and WebKit.
//
// jsdom has no top layer, no `showModal()`, no Popover API, no `:focus-visible` and no hit testing, so the unit suite
// (vite.config.ts) stubs them or skips them. These tests run the same components on the native path. Chromium runs each
// file twice, with the locale and time zone pinned both times, so a result never depends on the machine it runs on:
// once in en-GB and UTC, once in Arabic and Asia/Kolkata (a right-to-left language, and an offset that is not a whole
// hour). Firefox and WebKit run it once, in en-GB and UTC. The same tests as the Svelte catalog's browser-tests/.
//
// Run: pnpm run test:browser
import react from "@vitejs/plugin-react";
import { playwright } from "@vitest/browser-playwright";
import { defineConfig } from "vitest/config";

// `utcOffsetMinutes` is what the test checks: an engine may report a zone under an older name (Chromium says
// "Asia/Calcutta"), but its offset from UTC cannot differ.
function pinned(
    name: string,
    locale: string,
    timeZone: string,
    utcOffsetMinutes: number,
    browser: "chromium" | "firefox" | "webkit" = "chromium",
) {
    return {
        browser,
        name,
        provider: playwright({ contextOptions: { locale, timezoneId: timeZone } }),
        provide: { pinnedLocale: locale, pinnedUtcOffsetMinutes: utcOffsetMinutes },
    };
}

export default defineConfig({
    plugins: [react()],
    test: {
        include: ["browser-tests/**/*.browser.tsx"],
        browser: {
            enabled: true,
            headless: true,
            screenshotFailures: false,
            provider: playwright(),
            instances: process.env.LILY_BROWSER_SMOKE
                ? [pinned("en-GB UTC", "en-GB", "UTC", 0)]
                : [
                      pinned("en-GB UTC", "en-GB", "UTC", 0),
                      pinned("ar Asia/Kolkata", "ar", "Asia/Kolkata", 330),
                      pinned("Firefox en-GB UTC", "en-GB", "UTC", 0, "firefox"),
                      pinned("WebKit en-GB UTC", "en-GB", "UTC", 0, "webkit"),
                  ],
        },
    },
});
