// The part of jsdom the hydration test uses (hydrate.spec.ts). jsdom ships no types of its own, and this saves adding
// @types/jsdom for one constructor.
declare module "jsdom" {
    export class JSDOM {
        constructor(html?: string, options?: { url?: string; pretendToBeVisual?: boolean });
        readonly window: Window & typeof globalThis;
    }
}
