import { fileURLToPath, URL } from "node:url";
import { defineConfig } from "vitest/config";

// Standalone test harness for @lilydesignsystem/web-components-time-zone-picker.
export default defineConfig({
    resolve: {
        alias: {
            // Each @lilydesignsystem dependency (direct or transitive) comes from
            // the registry once published (the headless library as a peer dependency).
            // For local dev/test these aliases point the bare specifiers at the
            // sibling top-level subproject instead: a helper package's built
            // dist/ (build those first; bin/list-helper-packages web-components prints the
            // order), or the headless library's built dist/.
            "@lilydesignsystem/web-components-headless": fileURLToPath(
                new URL(
                    "../lily-design-system-web-components-headless/dist/index.js",
                    import.meta.url,
                ),
            ),
        },
    },
    test: {
        environment: "jsdom",
        setupFiles: ["./vitest-setup.ts"],
        include: ["**/*.test.ts"],
        exclude: ["node_modules/**", "dist/**"],
    },
});
