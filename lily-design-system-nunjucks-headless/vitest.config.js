import { defineConfig } from "vitest/config";

export default defineConfig({
    test: {
        maxWorkers: process.env.CI ? undefined : "25%",
        environment: "node",
        include: ["components/**/*.test.js", "test/**/*.test.js"],
    },
});
