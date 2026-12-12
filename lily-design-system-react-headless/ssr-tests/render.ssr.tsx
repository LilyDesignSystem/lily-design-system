import { mkdirSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { createElement, type ComponentType } from "react";
import { renderToString } from "react-dom/server";
import { afterAll, describe, expect, test } from "vitest";
import { modules, nameOf, REQUIRED } from "./cases";

// Server rendering (tasks.md P75-T3): every component is loaded and rendered with react-dom/server in plain Node, where
// there is no window or document. A component that reads a browser API when its module loads, or while it renders,
// throws here, as it would in a consumer's Next.js, Remix or other server render. It also writes each component's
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
            const module = await load();
            const component = (module.default ?? module[name]) as ComponentType<
                Record<string, unknown>
            >;
            expect(component, "a default or named export").toBeTruthy();
            html[name] = renderToString(createElement(component, REQUIRED[name] ?? {}));
            expect(typeof html[name]).toBe("string");
        });
    }
});

afterAll(() => {
    const out = new URL("./.out/", import.meta.url);
    mkdirSync(fileURLToPath(out), { recursive: true });
    writeFileSync(fileURLToPath(new URL("server-html.json", out)), JSON.stringify(html));
});
