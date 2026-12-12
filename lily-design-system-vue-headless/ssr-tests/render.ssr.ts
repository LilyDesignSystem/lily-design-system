import { mkdirSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { createSSRApp, h } from "vue";
import { renderToString } from "vue/server-renderer";
import { afterAll, describe, expect, test } from "vitest";
import { modules, nameOf, REQUIRED } from "./cases";

// Server rendering (tasks.md P75-T3): every component is loaded and rendered with vue/server-renderer in plain Node,
// where there is no window or document. A component that reads a browser API when its module loads, or while it
// renders, throws here, as it would in a consumer's Nuxt or other server render. It also writes each component's
// server HTML to ssr-tests/.out/server-html.json (not committed), which the hydration test then hydrates.

const html: Record<string, string> = {};

describe("server render", () => {
    test("there is no DOM here", () => {
        expect(typeof window).toBe("undefined");
        expect(typeof document).toBe("undefined");
    });

    test("every component is covered", () => {
        expect(Object.keys(modules).length).toBeGreaterThan(480);
        for (const name of Object.keys(REQUIRED))
            expect(
                Object.keys(modules).some((path) => path.endsWith(`/${name}.vue`)),
                name,
            ).toBe(true);
    });

    for (const [path, load] of Object.entries(modules)) {
        const name = nameOf(path);
        test(name, async () => {
            const { default: component } = await load();
            const app = createSSRApp({ render: () => h(component, REQUIRED[name] ?? {}) });
            // Vue reports a render error to its handler; make it fail the test.
            app.config.errorHandler = (error) => {
                throw error;
            };
            html[name] = await renderToString(app);
            expect(typeof html[name]).toBe("string");
        });
    }
});

afterAll(() => {
    const out = new URL("./.out/", import.meta.url);
    mkdirSync(fileURLToPath(out), { recursive: true });
    writeFileSync(fileURLToPath(new URL("server-html.json", out)), JSON.stringify(html));
});
