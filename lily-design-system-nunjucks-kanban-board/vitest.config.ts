import { fileURLToPath, URL } from "node:url";
import { defineConfig } from "vitest/config";

// Standalone test harness for @lilydesignsystem/nunjucks-kanban-board.
export default defineConfig({
    resolve: {
        alias: {
            // Each @lilydesignsystem client-script dependency (direct or
            // transitive) comes from the registry
            // once published (the headless library as a peer dependency). For local dev/test these aliases point the
            // bare specifiers at the sibling top-level subproject's built dist/
            // instead, so build those first (bin/list-helper-packages nunjucks).
            // Templates are found separately, through the Nunjucks search paths
            // the tests configure (the repository root holds every sibling).
            "@lilydesignsystem/nunjucks-listbox-behavior": fileURLToPath(
                new URL(
                    "../lily-design-system-nunjucks-listbox-behavior/dist/index.js",
                    import.meta.url,
                ),
            ),
        },
    },
    test: {
        environment: "node",
        setupFiles: ["./vitest-setup.ts"],
        include: ["**/*.test.ts"],
        exclude: ["node_modules/**", "dist/**"],
    },
});
