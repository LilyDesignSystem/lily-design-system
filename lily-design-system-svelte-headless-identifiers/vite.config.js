import { defineConfig } from "vitest/config";
import { svelte } from "@sveltejs/vite-plugin-svelte";
import { svelteTesting } from "@testing-library/svelte/vite";

export default defineConfig({
    plugins: [svelte(), svelteTesting()],
    test: {
        maxWorkers: process.env.CI ? undefined : "25%",
        environment: "jsdom",
        setupFiles: ["./vitest-setup.js"],
    },
});
