// Component tests in a real browser (tasks.md P75-T1): Vitest browser mode, Playwright Chromium, Firefox and WebKit.
//
// jsdom has no top layer, no `showModal()`, no Popover API, no `:focus-visible` and no hit testing, so the unit suite
// (vite.config.js) stubs them or skips them. These tests run the same components on the native path. Each test file
// runs twice, with the locale and time zone pinned both times, so a result never depends on the machine it runs on:
// once in en-GB and UTC, once in Arabic and Asia/Kolkata (a right-to-left language, and an offset that is not a whole hour).
//
// Chromium runs each file in both pinned settings; Firefox and WebKit run it once, in en-GB and UTC.
//
// Run: pnpm run test:browser
import { svelte } from "@sveltejs/vite-plugin-svelte";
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
    plugins: [svelte()],
    // The recipes are read as text by browser-tests/layout-recipes.browser.ts, so their own CSS and markup are tested.
    server: { fs: { allow: [".", "../recipes"] } },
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
                // Firefox and WebKit too (tasks.md P75-T1): WebKit found that a right-click's own pointerup closed the
                // context menu it had just opened.
                pinned("Firefox en-GB UTC", "en-GB", "UTC", 0, "firefox"),
                pinned("WebKit en-GB UTC", "en-GB", "UTC", 0, "webkit"),
            ],
        },
    },
});
