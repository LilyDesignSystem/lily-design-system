import adapter from "@sveltejs/adapter-static";
import { vitePreprocess } from "@sveltejs/vite-plugin-svelte";
import { sveltekit } from "@sveltejs/kit/vite";
import { transform } from "lightningcss";
import { readdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { defineConfig } from "vite";

const output = "build";
const site = adapter({
    pages: output,
    assets: output,
    fallback: "404.html",
    strict: true,
});

export default defineConfig({
    build: {
        modulePreload: {
            resolveDependencies: (_file: string, deps: string[]) =>
                deps.filter((dep) => dep.endsWith(".css")),
        },
        rolldownOptions: {
            output: {
                // One chunk per language for the translated page bodies (tasks.md P99-T19). A chunk per page adds a file
                // name to the preload list in the app entry, which every page on the site downloads.
                codeSplitting: {
                    groups: [
                        // One chunk per label pack. The demo imports eight packs whole, and shared with the header's picker names
                        // they would reach every page.
                        {
                            name: (id: string) => {
                                const language =
                                    /svelte-locale-translations\/label-packs\/([a-z]+)-001\.json/.exec(
                                        id,
                                    )?.[1];
                                return language ? `pack-${language}` : null;
                            },
                        },
                        {
                            name: (id: string) => {
                                const language =
                                    /\/src\/lib\/pages\/[^/]+\/([a-z]+)\.html\?raw$/.exec(id)?.[1];
                                return language ? `pages-${language}` : null;
                            },
                        },
                    ],
                },
            },
        },
    },
    plugins: [
        sveltekit({
            preprocess: vitePreprocess(),
            adapter: {
                ...site,
                async adapt(builder) {
                    await site.adapt(builder);
                    // Vite copies static assets verbatim. Minify the render-blocking
                    // stylesheets here, keeping the source theme copies byte-identical.
                    const themes = join(builder.root, output, "assets", "themes");
                    for (const name of await readdir(themes)) {
                        if (!name.endsWith(".css")) continue;
                        const filename = join(themes, name);
                        // Retain the theme's opening credit and licence notice during minification.
                        const source = (await readFile(filename, "utf8")).replace(/^\/\*/, "/*!");
                        const { code } = transform({
                            filename,
                            code: Buffer.from(source),
                            minify: true,
                        });
                        await writeFile(filename, code);
                    }
                },
            },

            prerender: {
                // The component demos are inert example snippets — some include
                // anchors like `href="#section"` that don't have a matching id on
                // the page. Demote that prerender check from error to warn so the
                // example markup can stay faithful to real-world consumer usage.
                handleMissingId: "warn",
            },
        }),
    ],
});
