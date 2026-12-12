import { mkdirSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { generateHydrationScript, renderToString } from "@solidjs/web";
import { afterAll, describe, expect, test } from "vitest";
import { componentOf, modules, nameOf, REQUIRED } from "./cases";

// Server rendering (tasks.md P75-T3): every component is loaded and rendered with Solid's renderToString in plain
// Node, where there is no window or document. A component that reads a browser API when its module loads, or while
// it renders, throws here, as it would in a consumer's SolidStart server render. It also writes each component's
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
                Object.keys(modules).some((path) => path.endsWith(`/${name}.tsx`)),
                name,
            ).toBe(true);
    });

    for (const [path, load] of Object.entries(modules)) {
        const name = nameOf(path);
        test(name, async () => {
            const component = componentOf(await load(), name);
            expect(component, "a default or named export").toBeTruthy();
            html[name] = renderToString(() => component(REQUIRED[name] ?? {}));
            expect(typeof html[name]).toBe("string");
        });
    }
});

afterAll(() => {
    const out = new URL("./.out/", import.meta.url);
    mkdirSync(fileURLToPath(out), { recursive: true });
    writeFileSync(fileURLToPath(new URL("server-html.json", out)), JSON.stringify(html));
    // The bootstrap script a SolidStart page puts in its head, which the client's hydrate needs.
    writeFileSync(fileURLToPath(new URL("hydration-script.html", out)), generateHydrationScript());
});
