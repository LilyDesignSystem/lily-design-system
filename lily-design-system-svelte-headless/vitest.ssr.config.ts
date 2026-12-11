import { svelte } from "@sveltejs/vite-plugin-svelte";
import { defineConfig } from "vitest/config";

// Server rendering, in plain Node with no DOM (tasks.md P75-T3). No svelteTesting plugin: it resolves Svelte to its
// browser build, and these tests must run the server one, as a consumer's SSR does.
export default defineConfig({
    plugins: [svelte()],
    test: {
        environment: "node",
        include: ["ssr-tests/**/*.ssr.ts"],
    },
});
