import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import nunjucks from "nunjucks";

const projectRoot = path.dirname(fileURLToPath(import.meta.url));
const headlessRoot = path.resolve(projectRoot, "..", "lily-design-system-nunjucks-headless");
// The national identifier macros live in their own add-on package since 2026-11-18 (spec/headless-identifiers), in the
// same components/{slug}/macro.njk layout, so it is a second search path after the headless one.
const identifiersRoot = path.resolve(
    projectRoot,
    "..",
    "lily-design-system-nunjucks-headless-identifiers",
);
// The helper packages are top-level subprojects (one per package, since
// 2026-10-10), so their templates resolve from the repository root, e.g.
// "lily-design-system-nunjucks-theme-picker/dist/theme-picker.njk".
const helpersRoot = path.resolve(projectRoot, "..");

export default function (eleventyConfig) {
    const env = new nunjucks.Environment(
        new nunjucks.FileSystemLoader([
            path.join(projectRoot, "src"),
            path.join(projectRoot, "src", "_includes"),
            headlessRoot,
            identifiersRoot,
            helpersRoot,
        ]),
        {
            autoescape: true,
            throwOnUndefined: false,
            trimBlocks: true,
            lstripBlocks: true,
        },
    );

    eleventyConfig.setLibrary("njk", env);

    eleventyConfig.addPassthroughCopy({ "src/assets": "assets" });
    // The 45 reference themes (synced from the repo root by bin/sync) and
    // the picker client runtimes, vendored from the top-level helper packages.
    // The pickers import the shared listbox module by its package name, which
    // the import map in layouts/base.njk points at the copy served here.
    eleventyConfig.addPassthroughCopy({ "src/themes": "themes" });
    const vendored = {
        "../lily-design-system-nunjucks-listbox-behavior/listbox-behavior.client.js":
            "assets/js/listbox-behavior.client.js",
        "../lily-design-system-nunjucks-theme-picker/theme-picker.client.js":
            "assets/js/theme-picker.client.js",
        // theme-picker.client.js imports it by a relative path (P21-T7).
        "../lily-design-system-nunjucks-theme-picker/theme-color.js": "assets/js/theme-color.js",
        // ...and theme-choice.js, the follow-this-device and cookie helpers (2026-11-16).
        "../lily-design-system-nunjucks-theme-picker/theme-choice.js": "assets/js/theme-choice.js",
        // ...and view-transition.js, the opt-in theme change transition (P32-T4).
        "../lily-design-system-nunjucks-theme-picker/view-transition.js":
            "assets/js/view-transition.js",
        "../lily-design-system-nunjucks-locale-picker/dist/index.js":
            "assets/js/locale-picker.client.js",
        "../lily-design-system-nunjucks-text-size-picker/text-size-picker.client.js":
            "assets/js/text-size-picker.client.js",
        "../lily-design-system-nunjucks-share-picker/share-picker.client.js":
            "assets/js/share-picker.client.js",
        "../lily-design-system-nunjucks-date-time-picker/dist/index.js":
            "assets/js/date-time-picker.client.js",
        // The keyboard behaviour of the catalog's macros, so a demo page has the same keys a consumer gets.
        "../lily-design-system-nunjucks-headless/components/nest-nav/nest-nav.js":
            "assets/js/headless/nest-nav/nest-nav.js",
        "../lily-design-system-nunjucks-headless/components/nest-nav/nest-nav-controller.js":
            "assets/js/headless/nest-nav/nest-nav-controller.js",
        "../lily-design-system-nunjucks-headless/components/roving.js":
            "assets/js/headless/roving.js",
        "../lily-design-system-nunjucks-headless/components/tab-bar/tab-bar.js":
            "assets/js/headless/tab-bar/tab-bar.js",
        "../lily-design-system-nunjucks-headless/components/menu/menu.js":
            "assets/js/headless/menu/menu.js",
        "../lily-design-system-nunjucks-headless/components/menu/menu-keys.js":
            "assets/js/headless/menu/menu-keys.js",
        "../lily-design-system-nunjucks-headless/components/menu-bar/menu-bar.js":
            "assets/js/headless/menu-bar/menu-bar.js",
        "../lily-design-system-nunjucks-headless/components/tree-list/tree.js":
            "assets/js/headless/tree-list/tree.js",
        "../lily-design-system-nunjucks-headless/components/rail-nav/rail-nav.js":
            "assets/js/headless/rail-nav/rail-nav.js",
        "../lily-design-system-nunjucks-headless/components/combobox/combobox.js":
            "assets/js/headless/combobox/combobox.js",
        "../lily-design-system-nunjucks-headless/components/sortable-list/sortable-list.js":
            "assets/js/headless/sortable-list/sortable-list.js",
        "../lily-design-system-nunjucks-headless/components/tooltip/tooltip-trigger.js":
            "assets/js/headless/tooltip/tooltip-trigger.js",
        "../lily-design-system-nunjucks-headless/components/widget-init.js":
            "assets/js/headless/widget-init.js",
        "../lily-design-system-nunjucks-headless/components/widget-keys.js":
            "assets/js/headless/widget-keys.js",
        "../lily-design-system-nunjucks-headless/components/macro-keys.js":
            "assets/js/headless/macro-keys.js",
        "../lily-design-system-nunjucks-headless/components/wheel-picker.js":
            "assets/js/headless/wheel-picker.js",
        "../lily-design-system-nunjucks-headless/components/navigation-menu/overflow-navigation.js":
            "assets/js/headless/navigation-menu/overflow-navigation.js",
    };
    // A passthrough copy skips a missing source without a word, which would
    // ship a site whose pickers silently never open. dist/index.js needs
    // `pnpm run build` in lily-design-system-nunjucks-locale-picker first.
    const missing = Object.keys(vendored).filter(
        (from) => !existsSync(path.resolve(projectRoot, from)),
    );
    if (missing.length > 0) {
        throw new Error(
            `.eleventy.js: missing picker scripts (build the helper packages first): ${missing.join(", ")}`,
        );
    }
    eleventyConfig.addPassthroughCopy(vendored);

    eleventyConfig.addFilter("kebabToCamel", (s) =>
        s.replace(/-([a-z0-9])/g, (_, c) => c.toUpperCase()),
    );

    eleventyConfig.addFilter("kebabToTitle", (s) =>
        s
            .split("-")
            .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
            .join(" "),
    );

    return {
        dir: {
            input: "src",
            output: "_site",
            includes: "_includes",
            data: "_data",
        },
        templateFormats: ["njk", "md", "html"],
        htmlTemplateEngine: "njk",
        markdownTemplateEngine: "njk",
    };
}
