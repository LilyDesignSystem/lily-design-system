import { defineConfig } from "vitest/config";
import vue from "@vitejs/plugin-vue";

// Server rendering, in plain Node with no DOM (tasks.md P75-T3).
export default defineConfig({
    plugins: [vue()],
    test: {
        environment: "node",
        include: ["ssr-tests/**/*.ssr.ts"],
    },
});
