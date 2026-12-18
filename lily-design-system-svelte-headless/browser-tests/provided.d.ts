// The values vitest.browser.config.ts provides to each pinned browser instance.
declare module "vitest" {
    export interface ProvidedContext {
        pinnedLocale: string;
        pinnedUtcOffsetMinutes: number;
    }
}

// The custom commands vitest.browser.config.ts registers.
declare module "vitest/browser" {
    interface BrowserCommands {
        mouseDown: () => Promise<void>;
        mouseUp: () => Promise<void>;
        mouseWheel: (deltaX: number, deltaY: number) => Promise<void>;
        emulateMedia: (options: {
            media?: "print" | "screen" | null;
            forcedColors?: "active" | "none" | null;
            reducedMotion?: "reduce" | "no-preference" | null;
        }) => Promise<void>;
    }
}

export {};
