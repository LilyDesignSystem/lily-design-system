import { defineConfig } from "vitest/config";
import vue from "@vitejs/plugin-vue";

export default defineConfig({
    plugins: [vue()],
    test: {
        maxWorkers: process.env.CI ? undefined : "25%",
        environment: "jsdom",
        setupFiles: ["./vitest-setup.ts"],
        exclude: [
            "**/node_modules/**",
            "**/.nuxt/**",
            "**/.output/**",
            "**/e2e/**",
            "**/*.stories.*",
        ],
    },
});
