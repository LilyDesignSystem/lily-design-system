#!/usr/bin/env node
// Generate index.ts — the public barrel re-exporting every component in
// components/. GENERATED rather than hand-maintained: the catalog is
// ~539 components and grows, and this barrel is ng-packagr's own
// `lib.entryFile` (see ng-package.json) -- the real published API
// surface, not a legacy artifact. It had no generator at all until
// 2026-09-26 (tasks.md P8-T16): the last 48 national-identifier
// components (both 2026-09-22 growth rounds) landed real -input/-view
// implementations but were never added here, so the published
// @lilydesignsystem/angular-headless package silently exported none of
// them, while every sibling catalog (svelte/react/vue/web-components)
// already regenerates its own barrel via its own build.mjs.
//
// Exported names are DISCOVERED from each source file rather than
// assumed to be exactly the file's own name: almost every component
// exports exactly one class matching its filename, but at least one
// (Listbox.ts) also exports a type (ListboxNavigation) that consumers
// need too. Guessing a single name per file would silently drop that.

import * as fs from "node:fs";
import * as path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.dirname(fileURLToPath(import.meta.url));
const componentsDir = path.join(root, "components");

/** Source files that are components -- not tests, not Storybook stories. */
function isComponentSource(name) {
    if (!name.endsWith(".ts")) return false;
    if (name.endsWith(".spec.ts")) return false;
    // Internal helper shared by the components; not part of the public API.
    if (name === "form-reset.ts") return false;
    // Internal token the form controls provide; form-control.ts exports the public LilyFormControl (tasks.md P96-T47).
    if (name === "form-value.ts") return false;
    if (name === "select-options.ts") return false;
    // Internal shared listbox machine (a copy from shared/); Listbox.ts exports the public ListboxNavigation.
    if (name === "listbox-machine.ts") return false;
    // Internal copies from shared/. widget-keys.ts stays: its TreeSelection and CropRect are public types.
    if (
        [
            "after-form-reset.ts",
            "attr-when-set.ts",
            "autosuggest-keys.ts",
            "button-countdown.ts",
            "date-parts.ts",
            "quantity-edit.ts",
            "dial-keys.ts",
            "file-tree-keys.ts",
            "horizontal-scroll.ts",
            "body-map-selection.ts",
            "decision-card.ts",
            "rating-scale.ts",
            "transfer-focus.ts",
            "option-highlight.ts",
            "combobox-keys.ts",
            "clipboard-copy.ts",
            "command-keys.ts",
            "context-menu-release.ts",
            "dev-warning.ts",
            "own-attributes.ts",
            "dialog-opener.ts",
            "field-control.ts",
            "menu-keys.ts",
            "modal-return.ts",
            "modal-stack.ts",
            "pin-keys.ts",
            "range-value.ts",
            "print-open.ts",
            "record-list-entries.ts",
            "record-list-state.ts",
            "repeatable-focus.ts",
            "search-action.ts",
            "search-escape.ts",
            "composer-enter.ts",
            "select-text.ts",
            "slide-keys.ts",
            "sortable-focus.ts",
            "tag-entry.ts",
            "tree-list-keys.ts",
            "timer-fieldset.ts",
        ].includes(name)
    )
        return false;
    if (name.includes(".stories.")) return false;
    // Pure modules (spec/healthcare-ui): their functions and types are listed in MODULE_EXPORTS below, since the type
    // scan would export their types as values and miss their functions.
    if (["clinical-format.ts", "ips-sections.ts", "table-sort.ts", "text-length.ts"].includes(name))
        return false;
    return true;
}

const files = fs.readdirSync(componentsDir).filter(isComponentSource).sort();

if (files.length === 0) {
    throw new Error(`No component sources found in ${componentsDir}.`);
}

// Pure modules that are public API but not components, so the component scan cannot find them (spec/healthcare-ui).
const MODULE_EXPORTS = [
    'export type { SortDirection } from "./components/table-sort";',
    'export { ageParts, durationParts, formatPartialDate, formatProportion, formatQuantity, formatRange, htmlDuration, MeterScaleError, meterScale, partialDatePrecision, toIsoDuration } from "./components/clinical-format";',
    'export type { AgePart, AgeUnit, DatePrecision, DurationParts, MeterScale, MeterScaleReason, ProportionKind, QuantityComparator } from "./components/clinical-format";',
    'export { IPS_REQUIRED_SECTIONS, IPS_SECTIONS, ipsContents, ipsMissingRequired, ipsSectionCode, ipsSectionId, ipsSectionIsRequired, ipsSectionLevel, IpsSectionsError } from "./components/ips-sections";',
    'export type { IpsContentsEntry, IpsSectionDefinition, IpsSectionEntry, IpsSectionLevel, IpsSectionsReason, IpsSectionStatus } from "./components/ips-sections";',
    'export { measureText, textLength } from "./components/text-length";',
    'export type { TextLength, TextLengthOptions, TextLengthUnit } from "./components/text-length";',
];

const lines = [];
const seen = new Map();

for (const file of files) {
    const name = file.slice(0, -".ts".length);
    const source = fs.readFileSync(path.join(componentsDir, file), "utf8");
    const exported = [...source.matchAll(/^export (?:class|interface|type) ([A-Za-z0-9_]+)/gm)].map(
        (match) => match[1],
    );

    if (exported.length === 0) {
        throw new Error(`${file}: no top-level "export class/interface/type" found.`);
    }

    lines.push(`export { ${exported.join(", ")} } from "./components/${name}";`);

    // A duplicated export name makes the barrel ambiguous, and bundlers
    // resolve that by dropping one side silently. Fail loudly instead.
    for (const name of exported) {
        if (seen.has(name)) {
            throw new Error(
                `Duplicate export "${name}": declared by both ${seen.get(name)} and ${file}.`,
            );
        }
        seen.set(name, file);
    }
}

const barrel =
    "// Lily Design System - Angular Headless\n" +
    "// Barrel re-export for every component in the catalog.\n" +
    "// Generated by generate-index.mjs -- do not edit by hand.\n\n" +
    lines.join("\n") +
    "\n\n" +
    MODULE_EXPORTS.join("\n") +
    "\n";

const index = path.join(root, "index.ts");
if (process.argv.includes("--check")) {
    if (fs.readFileSync(index, "utf8") !== barrel) {
        console.error(
            "Angular index.ts is stale. Check the public exports and run node generate-index.mjs.",
        );
        process.exitCode = 1;
    }
} else {
    fs.writeFileSync(index, barrel);
    console.log(`generated index.ts (${files.length} components, ${seen.size} exports)`);
}
