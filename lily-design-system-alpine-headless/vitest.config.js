import { defineConfig } from "vitest/config";

export default defineConfig({
    test: {
        maxWorkers: process.env.CI ? undefined : "25%",
        environment: "jsdom",
        include: ["components/*.test.js"],
        setupFiles: ["./vitest-setup.js"],
    },
});
