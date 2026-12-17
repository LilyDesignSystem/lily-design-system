import { defineConfig } from "vitest/config";
import { svelte } from "@sveltejs/vite-plugin-svelte";
import { svelteTesting } from "@testing-library/svelte/vite";

// Standalone test harness for @lilydesignsystem/svelte-record-editor.
export default defineConfig({
    plugins: [svelte(), svelteTesting()],
    test: {
        environment: "jsdom",
        setupFiles: ["./vitest-setup.js"],
        include: ["**/*.test.ts"],
        exclude: ["node_modules/**", "dist/**"],
        // field-hooks.test.ts reads the reference themes as text; Vitest otherwise empties every CSS import.
        css: { include: [/\/themes\/[^/]+\.css/] },
    },
});
