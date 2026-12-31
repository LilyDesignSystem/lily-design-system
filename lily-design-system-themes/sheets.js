// One component sheet and a small file per theme (tasks.md P22-T13). The package build writes them beside the full themes:
//
//   dist/components.css        every component rule, once, reading only the theme's custom properties;
//   dist/{slug}/theme.css      a theme's own values, for each theme that uses the shared rules (themes/shared/themes.json);
//   dist/sheets.json           which themes have one, and which are standalone.
//
// A page loads components.css and one or more theme.css files, in any order. The full theme, dist/{slug}.css, is still the
// whole look in one file. Unlike it, a theme.css also applies to any element that carries data-theme, so a section of a page
// can wear another theme. Never edit the output: change themes/shared/ or themes/tokens/, or this file.
import { parseCss, stripComments } from "./entries.js";

const FOCUS_RING = "--lily-focus-ring: var(--color-primary);";
const FONT = /--lily-font-body-latin:\s*([^;]+);/;
// A theme's optional link colours. Each theme.css sets all of them, so a theme inside another never inherits the outer one's.
const LINKS = ["link", "link-hover", "link-active", "link-visited"].map((n) => "--lily-theme-" + n);
const LAYERS = "@layer lily-theme-default, lily-theme-selected, lily, lily-shared;\n";

function once(text, from, to) {
    if (text.split(from).length !== 2)
        throw new Error("expected once in the shared rules: " + from);
    return text.replace(from, () => to);
}

// The end of a full theme's token layers, where its component rules start.
const bodyStart = (css) => css.indexOf("\n}\n", css.indexOf("@layer lily-theme-selected {")) + 3;

// The shared sheet, from the component rules of a theme with no value of its own (light).
export function componentSheet(css) {
    let text = stripComments(css.slice(bodyStart(css))).trim();
    const font = text.match(FONT)[1].replace(/\s+/g, " ");
    text = once(
        text,
        FOCUS_RING,
        "--lily-focus-ring: var(--lily-theme-focus-ring, var(--color-primary));",
    );
    text = text.replace(
        FONT,
        () => "--lily-font-body-latin: var(--lily-theme-font-body-latin, " + font + ");",
    );
    // Values built from a theme's tokens are worked out where they are declared, so an element with its own theme declares
    // them again.
    for (const first of ["--lily-surface:", "--lily-brand:", "--lily-link:"]) {
        const re = new RegExp(":where\\(:root\\)( \\{\\s*" + first + ")", "g");
        if ([...text.matchAll(re)].length !== 1)
            throw new Error("expected one :root block starting " + first);
        text = text.replace(re, ":where(:root, [data-theme])$1");
    }
    return (
        "/* Lily Design System component rules, shared by the themes in sheets.json. Load with one or more {theme}/theme.css. */\n" +
        LAYERS +
        text +
        "\n\n@layer lily {\n" +
        "    :where([data-theme]:not(:root)) {\n" +
        "        color: var(--lily-text);\n" +
        "        background-color: var(--lily-surface);\n" +
        "    }\n}\n\n" +
        "@layer lily-shared {\n    :where([data-theme]) {\n" +
        "        --lily-font-body: var(--lily-font-script,) var(--lily-font-body-latin);\n    }\n}\n"
    );
}

// A theme's own file: its header (provenance and licence) and its values, in the two token layers of the full theme.
export function themeSheet(css, slug, values = {}) {
    const header = css
        .slice(0, css.indexOf("*/") + 2)
        .replace(
            / \* Standalone Lily[\s\S]*?\n \*\n/,
            () =>
                " * This theme's values. Load it with components.css, which holds the component rules.\n *\n",
        );
    const block = parseCss(css).find(
        (n) => n.type === "group" && n.prelude === "@layer lily-theme-selected",
    );
    const rule = block.children.find((n) => n.type === "rule");
    const lines = stripComments(rule.body)
        .trim()
        .split("\n")
        .map((l) => l.trim());
    const declared = new Set(lines.map((l) => l.split(":")[0]));
    lines.push("--lily-theme-focus-ring: " + (values["focus-ring"] ?? "initial") + ";");
    lines.push("--lily-theme-font-body-latin: " + (values["font-body-latin"] ?? "initial") + ";");
    for (const name of LINKS) if (!declared.has(name)) lines.push(name + ": initial;");
    const layer = (name, selector) =>
        "@layer " +
        name +
        " {\n    :where(" +
        selector +
        ") {\n" +
        lines.map((l) => "        " + l + "\n").join("") +
        "    }\n}\n";
    return (
        header +
        "\n" +
        LAYERS +
        layer("lily-theme-default", ":root") +
        layer("lily-theme-selected", '[data-theme="' + slug + '"]')
    );
}

// Every file of this form: a map of the path in dist to its text. read(slug) gives a full theme; shared is themes.json.
export function sheets(read, shared) {
    const files = new Map([["components.css", componentSheet(read("light"))]]);
    for (const [slug, values] of Object.entries(shared.themes))
        files.set(slug + "/theme.css", themeSheet(read(slug), slug, values));
    const list = {
        components: "./components.css",
        themes: Object.keys(shared.themes),
        standalone: shared.standalone,
    };
    files.set("sheets.json", JSON.stringify(list, null, 2) + "\n");
    return files;
}
