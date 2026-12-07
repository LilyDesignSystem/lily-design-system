import { fileURLToPath, URL } from "node:url";
import { defineConfig } from "vitest/config";

// Standalone test harness for @lilydesignsystem/html-text-size-picker.
export default defineConfig({
    resolve: {
        alias: {
            // Each @lilydesignsystem dependency (direct or transitive) comes from
            // the registry once published (the headless library as a peer dependency).
            // For local dev/test these aliases point the bare specifiers at the
            // sibling top-level subproject instead: a helper package's built
            // dist/ (build those first; bin/list-helper-packages html prints the
            // order), or the headless library's source file, which needs no build.
            "@lilydesignsystem/html-headless/components/listbox-controller.js": fileURLToPath(
                new URL(
                    "../lily-design-system-html-headless/components/listbox-controller.js",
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
