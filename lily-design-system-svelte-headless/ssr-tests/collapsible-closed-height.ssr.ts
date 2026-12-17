import { mkdirSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { render } from "svelte/server";
import { afterAll, expect, test } from "vitest";
import Collapsible from "../components/Collapsible/Collapsible.svelte";
import { COLLAPSIBLE_CASES } from "../browser-tests/collapsible-closed-height-cases";

// Collapsible's server HTML, closed, for the closed-height browser test to hydrate (tasks.md P96-T26). Written to
// ssr-tests/.out/collapsible-html.json (not committed); `bin/ci` runs this before `pnpm run test:browser`.

const html: Record<string, string> = {};

for (const [name, props] of Object.entries(COLLAPSIBLE_CASES)) {
    test(`${name}: a closed details with its summary first`, () => {
        const { body } = render(Collapsible, { props: props as never });
        expect(body).toMatch(/^(<!--[^>]*-->)*<details class="collapsible"><summary>/);
        expect(body).not.toMatch(/<details[^>]*\sopen/);
        html[name] = body;
    });
}

afterAll(() => {
    const out = new URL("./.out/", import.meta.url);
    mkdirSync(fileURLToPath(out), { recursive: true });
    writeFileSync(fileURLToPath(new URL("collapsible-html.json", out)), JSON.stringify(html));
});
