import { defineConfig } from "vitest/config";
import angular from "@analogjs/vite-plugin-angular";

// Vitest configuration for the Angular headless component library. Three projects, so a bare `vitest run` runs all three.
// `unit`: @analogjs/vite-plugin-angular compiles Angular templates in test files, and jsdom provides a browser-like
// DOM for ARIA / class assertions via TestBed.createComponent + ComponentFixture.
// `prerender`: a real server render, with no jsdom and no TestBed, so `document` is undefined as it is while
// prerendering (prerender/prerender.spec.ts).
// `hydrate`: each component rendered on the server, then hydrated by the browser app in a jsdom window the test
// installs itself once the server renders are done (hydrate/hydrate.spec.ts).

export default defineConfig({
    test: {
        maxWorkers: process.env.CI ? undefined : "25%",
        projects: [
            {
                plugins: [angular()],
                test: {
                    name: "unit",
                    globals: true,
                    environment: "jsdom",
                    setupFiles: ["./vitest-setup.ts"],
                    include: ["components/**/*.spec.ts"],
                },
            },
            {
                plugins: [angular()],
                test: {
                    name: "prerender",
                    globals: true,
                    environment: "node",
                    include: ["prerender/**/*.spec.ts"],
                    testTimeout: 120000,
                },
            },
            {
                plugins: [angular()],
                test: {
                    name: "hydrate",
                    globals: true,
                    environment: "node",
                    include: ["hydrate/**/*.spec.ts"],
                    testTimeout: 300000,
                },
            },
        ],
    },
});
