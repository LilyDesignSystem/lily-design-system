// Subpath exports (tasks.md P87-T6): package.json's "exports" has "." and one entry per component, written by build.mjs.
// From 1.0 the map is contract, so it must list every component (a new one reachable at once) and nothing internal.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, test } from "vitest";

const root = dirname(fileURLToPath(import.meta.url));
const exportsMap = JSON.parse(readFileSync(join(root, "package.json"), "utf8")).exports as Record<
    string,
    unknown
>;
const components = readdirSync(join(root, "components"), { withFileTypes: true })
    .filter(
        (e) => e.isDirectory() && existsSync(join(root, "components", e.name, `${e.name}.svelte`)),
    )
    .map((e) => e.name)
    .sort();

describe("package exports", () => {
    test("every component has its own subpath, pointing at its built file and types", () => {
        expect(components.length).toBeGreaterThan(480);
        for (const name of components)
            expect(exportsMap[`./${name}`], name).toEqual({
                types: `./dist/components/${name}/${name}.svelte.d.ts`,
                svelte: `./dist/components/${name}/${name}.svelte`,
                default: `./dist/components/${name}/${name}.svelte`,
            });
    });

    test("nothing else is exported but the barrel, the two public modules and package.json", () => {
        const extra = Object.keys(exportsMap).filter((key) => !components.includes(key.slice(2)));
        expect(extra.sort()).toEqual([
            ".",
            "./clinical-format",
            "./ips-sections",
            "./package.json",
        ]);
    });
});
