import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

// Server rendering, in plain Node with no DOM (tasks.md P75-T3).
export default defineConfig({
    plugins: [react()],
    test: {
        environment: "node",
        include: ["ssr-tests/**/*.ssr.tsx"],
    },
});
