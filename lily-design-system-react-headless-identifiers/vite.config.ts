import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

export default defineConfig({
    plugins: [react()],
    test: {
        maxWorkers: process.env.CI ? undefined : "25%",
        environment: "jsdom",
        setupFiles: ["./vitest-setup.ts"],
    },
});
