// Subpath exports (tasks.md P87-T6): package.json's "exports" has ".", one "./*" pattern for the components and the three
// public modules, written by build.mjs. From 1.0 the map is contract: every component is reachable at once through the
// pattern, and nothing internal is, because the pattern only reaches components/X/X.svelte.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, test } from "vitest";

const root = dirname(fileURLToPath(import.meta.url));
const exportsMap = JSON.parse(readFileSync(join(root, "package.json"), "utf8")).exports as Record<
    string,
    Record<string, string> | string
>;
const components = readdirSync(join(root, "components"), { withFileTypes: true })
    .filter(
        (e) => e.isDirectory() && existsSync(join(root, "components", e.name, `${e.name}.svelte`)),
    )
    .map((e) => e.name)
    .sort();

// Node's rule for a pattern target: every `*` becomes the matched subpath.
const target = (subpath: string, condition: string): string | undefined => {
    const explicit = exportsMap[`./${subpath}`];
    if (explicit) return typeof explicit === "string" ? explicit : explicit[condition];
    const pattern = exportsMap["./*"] as Record<string, string>;
    return pattern[condition]?.replace(/\*/g, subpath);
};

describe("package exports", () => {
    test("the map is the barrel, one component pattern, the three public modules and package.json", () => {
        expect(Object.keys(exportsMap).sort()).toEqual([
            ".",
            "./*",
            "./clinical-format",
            "./ips-sections",
            "./package.json",
            "./text-length",
        ]);
    });

    test("every component resolves to its built file and types", () => {
        expect(components.length).toBeGreaterThan(480);
        for (const name of components) {
            expect(target(name, "types"), name).toBe(
                `./dist/components/${name}/${name}.svelte.d.ts`,
            );
            expect(target(name, "svelte"), name).toBe(`./dist/components/${name}/${name}.svelte`);
            expect(target(name, "default"), name).toBe(`./dist/components/${name}/${name}.svelte`);
        }
    });

    test("an internal module resolves to no file in the package", () => {
        for (const internal of ["dev-warning", "widget-keys", "Popover/popover"])
            expect(target(internal, "default")).toBe(
                `./dist/components/${internal}/${internal}.svelte`,
            );
        // components/widget-keys/widget-keys.svelte and the like do not exist, so these fail to import.
        expect(existsSync(join(root, "components", "widget-keys", "widget-keys.svelte"))).toBe(
            false,
        );
        expect(existsSync(join(root, "components", "dev-warning", "dev-warning.svelte"))).toBe(
            false,
        );
    });
});
