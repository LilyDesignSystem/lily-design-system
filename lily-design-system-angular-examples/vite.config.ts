/// <reference types="vitest" />
import { defineConfig } from "vite";
import analog from "@analogjs/platform";
import angular from "@analogjs/vite-plugin-angular";
import nitro from "@analogjs/vite-plugin-nitro";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

// Build the prerender route list at config time so the SSG step emits
// every component-detail page plus the composed-page demos plus the
// top-level routes. The catalog is the canonical components.tsv at
// the repo root.

const TSV = resolve(__dirname, "..", "components.tsv");
const slugs = readFileSync(TSV, "utf8")
    .split("\n")
    .map((line) => line.split("\t")[0])
    .filter(Boolean);

const composedPages = [
    "/demos/actions",
    "/demos/composed-inputs",
    "/demos/disclosures",
    "/demos/modals",
    "/demos/modals-open",
    "/demos/tree-and-overflow",
    "/book-an-appointment",
    "/contact-form",
    "/dashboard",
    "/dialog-flow",
    "/nest-nav",
    "/rail-nav",
    "/tree-nav",
    "/sortable-priorities",
    "/popups-in-a-modal",
    "/file-upload-form",
    "/find-patient",
    "/flow-board",
    "/observations-chart",
    "/immunization-coverage",
    "/fieldwork",
    "/community-visits",
    "/booking-change",
    "/report-a-streetlight",
    "/volunteering",
    "/referral-pathway",
    "/registration",
    "/election-information",
    "/funding",
    "/chat-interface",
    "/handover",
    "/navigation-and-menus",
    "/page-layout",
    "/patient-summary",
    "/rating-and-feedback",
    "/results-inbox",
    "/rtl-demo",
    "/search-and-filter",
    "/settings-page",
    "/tabbed-interface",
    "/task-management",
    "/timeline-and-cards",
    "/ward-board",
    "/angular-forms",
    "/hidden-text-separators",
];

const prerenderRoutes = [
    "/",
    "/components",
    ...slugs.map((s) => `/components/${s}`),
    ...composedPages,
];

export default defineConfig(() => ({
    build: {
        target: ["es2022"],
        outDir: "dist/client",
    },
    resolve: {
        mainFields: ["module"],
    },
    // Keep Analog's router module out of dep pre-bundling/optimisation so the
    // `ANALOG_ROUTE_FILES = {}` placeholder reaches the analog-glob-routes
    // transform un-reformatted; otherwise its brittle string replace misses and
    // the file-based routes resolve to an empty set.
    optimizeDeps: {
        exclude: ["@analogjs/router"],
    },
    ssr: {
        noExternal: ["@analogjs/router"],
    },
    plugins: [
        // Analog 3 splits the platform into three plugins: Analog's routing, the Angular compiler, and Nitro's build and prerender
        // (https://analogjs.org/docs/guides/migrating-v2-to-v3). Without nitro() the build emits a client-only app and no pages.
        analog(),
        angular(),
        nitro({
            prerender: {
                routes: prerenderRoutes,
            },
        }),
    ],
}));
