// The values vitest.browser.config.ts provides to each pinned browser instance.
declare module "vitest" {
    export interface ProvidedContext {
        pinnedLocale: string;
        pinnedUtcOffsetMinutes: number;
    }
}

export {};
