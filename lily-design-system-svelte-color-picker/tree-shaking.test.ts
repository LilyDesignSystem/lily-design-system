// @vitest-environment node
// Tree shaking (Roadmaps component tracker): a bundle that imports only normalizeHex leaves out the CSS named-colour table
// and the component. CSS_NAMED_COLORS is marked pure and the package declares "sideEffects": false.
import { svelte } from "@sveltejs/vite-plugin-svelte";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { build, type Rollup } from "vite";
import { expect, test } from "vitest";

async function bundle(source: string): Promise<string> {
    const dir = mkdtempSync(join(tmpdir(), "lily-bundle-"));
    try {
        const entry = join(dir, "entry.js");
        writeFileSync(entry, source);
        const output = (await build({
            configFile: false,
            logLevel: "silent",
            root: import.meta.dirname,
            plugins: [svelte()],
            resolve: {
                alias: {
                    "@lilydesignsystem/svelte-color-picker": import.meta.dirname + "/index.ts",
                },
            },
            build: {
                write: false,
                minify: false,
                lib: { entry, formats: ["es"], fileName: "out" },
                rollupOptions: { external: [/^svelte/] },
            },
        })) as Rollup.RollupOutput[];
        return output
            .flatMap((o) => o.output)
            .map((chunk) => ("code" in chunk ? chunk.code : ""))
            .join("\n");
    } finally {
        rmSync(dir, { recursive: true, force: true });
    }
}

test("importing only normalizeHex leaves out the named-colour table and the component", async () => {
    const code = await bundle(
        'import { normalizeHex } from "@lilydesignsystem/svelte-color-picker";\nconsole.log(normalizeHex(globalThis.x));\n',
    );
    expect(code).toContain("normalizeHex");
    expect(code).not.toContain("rebeccapurple");
    expect(code).not.toContain("color-picker");
}, 60_000);

test("importing nameOfColor keeps the table it needs", async () => {
    const code = await bundle(
        'import { nameOfColor } from "@lilydesignsystem/svelte-color-picker";\nconsole.log(nameOfColor("#663399"));\n',
    );
    expect(code).toContain("rebeccapurple");
}, 60_000);
