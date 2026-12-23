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
import type { BrowserCommand } from "vitest/node";

// Press and release the main mouse button where the pointer is (after userEvent.hover), so a test can read a control's
// pressed (:active) state: userEvent only clicks, which presses and releases at once (tasks.md P96-T24).
const mouseDown: BrowserCommand<[]> = async (context) => {
    if (context.provider.name !== "playwright") throw new Error("mouseDown needs Playwright");
    await (context as unknown as { page: { mouse: { down(): Promise<void> } } }).page.mouse.down();
};
const mouseUp: BrowserCommand<[]> = async (context) => {
    if (context.provider.name !== "playwright") throw new Error("mouseUp needs Playwright");
    await (context as unknown as { page: { mouse: { up(): Promise<void> } } }).page.mouse.up();
};

// Turn the mouse wheel where the pointer is (after userEvent.hover): a notched wheel's few large steps or a trackpad's many
// small ones, as real wheel events the browser scrolls by itself (tasks.md P96-T56).
const mouseWheel: BrowserCommand<[deltaX: number, deltaY: number]> = async (
    context,
    deltaX,
    deltaY,
) => {
    if (context.provider.name !== "playwright") throw new Error("mouseWheel needs Playwright");
    await (
        context as unknown as { page: { mouse: { wheel(x: number, y: number): Promise<void> } } }
    ).page.mouse.wheel(deltaX, deltaY);
};

// Emulate print media (or put the screen back with null), so a test can read the themes' @media print rules (tasks.md P96-T56).
type Emulated = {
    media?: "print" | "screen" | null;
    forcedColors?: "active" | "none" | null;
    reducedMotion?: "reduce" | "no-preference" | null;
};
const emulateMedia: BrowserCommand<[options: Emulated]> = async (context, options) => {
    if (context.provider.name !== "playwright") throw new Error("emulateMedia needs Playwright");
    await (
        context as unknown as { page: { emulateMedia(options: Emulated): Promise<void> } }
    ).page.emulateMedia(options);
};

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
    // browser-tests/calendar-range-themed.browser.ts mounts two helper packages from their source. CI's headless job does not
    // install them, so what they import is found here, and there is one copy of Svelte (tasks.md P97-T3).
    resolve: {
        dedupe: ["svelte"],
        alias: {
            "@lilydesignsystem/svelte-headless": new URL("./dist/index.js", import.meta.url)
                .pathname,
            "@lilydesignsystem/svelte-date-time-picker": new URL(
                "../lily-design-system-svelte-date-time-picker/index.ts",
                import.meta.url,
            ).pathname,
        },
    },
    // The recipes are read as text by browser-tests/layout-recipes.browser.ts, so their own CSS and markup are tested.
    server: {
        fs: {
            allow: [
                ".",
                "../recipes",
                "../themes",
                "../lily-design-system-svelte-calendar",
                "../lily-design-system-svelte-data-grid",
                "../lily-design-system-svelte-date-time-picker",
            ],
        },
    },
    test: {
        include: ["browser-tests/**/*.browser.ts"],
        browser: {
            enabled: true,
            headless: true,
            screenshotFailures: false,
            commands: { mouseDown, mouseUp, mouseWheel, emulateMedia },
            provider: playwright(),
            instances: process.env.LILY_BROWSER_SMOKE
                ? [pinned("en-GB UTC", "en-GB", "UTC", 0)]
                : [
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
