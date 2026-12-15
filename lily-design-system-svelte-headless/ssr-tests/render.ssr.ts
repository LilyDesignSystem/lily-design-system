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

// Ids across requests (tasks.md P87-T8): a server renders many requests, and the browser hydrates each one from a fresh
// start, so an id that depends on how many requests came before (a module counter) breaks id, aria-controls and
// aria-labelledby on hydration. Every component renders twice here and must give the same ids, each one once.
describe("server ids", () => {
    const ids = (body: string) => [...body.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
    for (const [path, load] of Object.entries(modules)) {
        const name = nameOf(path);
        test(name, async () => {
            const { default: component } = await load();
            const props = REQUIRED[name] ?? {};
            const first = ids(render(component, { props }).body);
            const second = ids(render(component, { props }).body);
            expect(second).toEqual(first);
            expect(new Set(first).size).toBe(first.length);
        });
    }
});

afterAll(() => {
    const out = new URL("./.out/", import.meta.url);
    mkdirSync(fileURLToPath(out), { recursive: true });
    writeFileSync(fileURLToPath(new URL("server-html.json", out)), JSON.stringify(html));
});
