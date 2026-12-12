import { mkdirSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { render } from "svelte/server";
import { afterAll, describe, expect, test } from "vitest";
import { modules, nameOf, REQUIRED } from "./cases";

// Server rendering (tasks.md P75-T3): every component is loaded and rendered with svelte/server in plain Node, where
// there is no window or document. A component that reads a browser API when its module loads, or while it renders,
// throws here, as it would in a consumer's SvelteKit, Astro or other server render.
//
// It also writes each component's server HTML to ssr-tests/.out/server-html.json (not committed), for the hydration
// test (browser-tests/hydrate.browser.ts) to hydrate; `bin/ci` runs this before `pnpm run test:browser`.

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
                Object.keys(modules).some((path) => path.endsWith(`/${name}.svelte`)),
                name,
            ).toBe(true);
    });

    for (const [path, load] of Object.entries(modules)) {
        const name = nameOf(path);
        test(name, async () => {
            const { default: component } = await load();
            const { body } = render(component, { props: REQUIRED[name] ?? {} });
            expect(typeof body).toBe("string");
            html[name] = body;
        });
    }
});

afterAll(() => {
    const out = new URL("./.out/", import.meta.url);
    mkdirSync(fileURLToPath(out), { recursive: true });
    writeFileSync(fileURLToPath(new URL("server-html.json", out)), JSON.stringify(html));
});
