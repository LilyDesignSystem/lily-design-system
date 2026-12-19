import { defineConfig } from "vitest/config";

export default defineConfig({
    test: {
        maxWorkers: process.env.CI ? undefined : "25%",
        include: ["test/*.test.js"],
        testTimeout: 60000,
    },
});
