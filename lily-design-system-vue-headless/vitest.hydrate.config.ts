import { defineConfig } from "vitest/config";
import vue from "@vitejs/plugin-vue";

// Hydration (tasks.md P75-T3): the server HTML that the server-render test wrote, hydrated with createSSRApp under
// jsdom. Run by `pnpm run test:ssr`, after the server render.
export default defineConfig({
    plugins: [vue()],
    test: {
        environment: "jsdom",
        include: ["ssr-tests/**/*.hydrate.ts"],
    },
});
