import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

// Hydration (tasks.md P75-T3): the server HTML that the server-render test wrote, hydrated with hydrateRoot under
// jsdom. Run by `pnpm run test:ssr`, after the server render.
export default defineConfig({
    plugins: [react()],
    test: {
        environment: "jsdom",
        include: ["ssr-tests/**/*.hydrate.tsx"],
    },
});
