// Where a planted value goes (tasks.md P50-T9): a rendered check of the healthcare components against
// phi-attributes.tsv (copied here from the repository root by bin/sync) and PHI.md. bin/check-phi-attributes reads source;
// this renders each component with a synthetic sentinel in every prop that takes text or a number, read from its own
// `defineProps` so a new prop is planted too, then looks at every attribute and every text node, through a record switch
// and through any warning or error.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { cleanup, render } from "@testing-library/vue";
import type { Component } from "vue";
import { afterEach, describe, expect, test, vi } from "vitest";

const PACKAGE = join(import.meta.dirname, "..");
const LISTED = new Map<string, Set<string>>();
for (const line of readFileSync(join(PACKAGE, "phi-attributes.tsv"), "utf8").split("\n")) {
    if (!line || line.startsWith("#")) continue;
    const [slug, attribute] = line.split("\t");
    if (!LISTED.has(slug)) LISTED.set(slug, new Set());
    LISTED.get(slug)!.add(attribute);
}
const SLUGS = [...LISTED.keys()].sort();
const pascal = (slug: string) =>
    slug.replace(/(^|-)([a-z])/g, (_, __, letter) => letter.toUpperCase());
const source = (slug: string) =>
    readFileSync(join(import.meta.dirname, `${pascal(slug)}.vue`), "utf8");
// Relations between elements, built from the consumer's own id, and form field names are skipped, as
// bin/check-phi-attributes skips them.
const RELATION =
    /^(id|name|for|aria-labelledby|aria-describedby|aria-controls|commandfor|popovertarget)$/;
const SENTINEL = /zq[AB]\d+q|9[12]7\d{3}/;
// The modules of the listed components only.
const MODULES: Record<string, Component> = {};
for (const slug of SLUGS) {
    MODULES[slug] = (await import(/* @vite-ignore */ `./${pascal(slug)}.vue`)).default;
}

/** The props a component declares, from its compiled `defineProps`. */
const declared = (slug: string): Record<string, { type?: unknown }> =>
    (MODULES[slug] as unknown as { props?: Record<string, { type?: unknown }> }).props ?? {};
const propNames = (slug: string): string[] =>
    Object.keys(declared(slug)).filter((name) => name !== "class");

// Props that are not free text. A function gives the value for run "A" or "B"; `undefined` leaves the prop out.
type Value = (text: (name: string) => string, number: () => number) => unknown;
const left: Value = () => undefined;
const SHARED: Record<string, Value> = {
    onclose: left,
    open: () => true,
    dismissible: () => true,
    required: () => true,
    atomic: left,
    live: left,
    defaultValue: left,
    defaultSelected: left,
    suggestions: (text) => [
        { id: text("suggestion-id"), label: text("suggestion"), isRecommended: true },
    ],
    links: (text) => [{ label: text("link"), href: text("link-href") }],
    overrideReasons: (text) => [{ code: text("reason-code"), display: text("reason") }],
    headingLevel: () => 3,
    trigger: left,
    banner: left,
    details: left,
    meta: left,
    warning: left,
    narrative: left,
    initialFocus: left,
    triggerAttributes: left,
    popupAttributes: left,
    showWithdrawn: left,
    narrativeOpen: left,
    statusPlacement: left,
    entryCount: () => 1,
    min: () => 0,
    max: () => 10,
    meterValue: (_, number) => number(),
    meterMin: (_, number) => number(),
    meterMax: (_, number) => number(),
    meterLow: (_, number) => number(),
    meterHigh: (_, number) => number(),
    meterOptimum: (_, number) => number(),
    regions: (text) => [{ id: text("region-id"), label: text("region-label") }],
    selected: (text) => [text("selected")],
    ranges: (text) => [{ label: text("range-label"), text: text("range-text") }],
    sections: (text) => [{ key: "allergies", heading: text("section-heading"), status: "known" }],
    duration: (_, number) => `P${number()}D`,
    requiredHeadings: (text) => ({
        medications: text("medications"),
        allergies: text("allergies"),
        problems: text("problems"),
    }),
};
// The state words a component accepts, where a planted value would be refused.
const PER_SLUG: Record<string, Record<string, Value>> = {
    "decision-support-card": { indicator: () => "warning" },
    "medical-banner": { type: () => "warning" },
    "international-patient-summary-section": {
        section: () => "allergies",
        status: () => "known",
        level: () => "required",
    },
};

function props(slug: string, run: "A" | "B"): Record<string, unknown> {
    const planted: Record<string, string> = {};
    let n = 0;
    const text = (name: string) => (planted[name] ??= `zq${run}${n++}q`);
    const number = () => (run === "A" ? 917000 : 927000) + n++;
    const result: Record<string, unknown> = {};
    for (const name of propNames(slug)) {
        const value = PER_SLUG[slug]?.[name] ?? SHARED[name];
        // A boolean the sweep has no value for is left at its default.
        const flag = !value && declared(slug)[name]?.type === Boolean;
        const given = value ? value(text, number) : flag ? undefined : text(name);
        if (given !== undefined) result[name] = given;
    }
    return result;
}

function show(slug: string, values: Record<string, unknown>) {
    const view = render(MODULES[slug], { props: values, slots: { default: "child" } });
    return {
        container: view.container,
        rerender: (next: Record<string, unknown>) => view.rerender(next),
        unmount: view.unmount,
    };
}

afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
});

describe("planted values (PHI.md, phi-attributes.tsv)", () => {
    test("a planted value reaches only the attributes phi-attributes.tsv lists for its component", () => {
        const unlisted: string[] = [];
        let reached = 0;
        for (const slug of SLUGS) {
            const { container, unmount } = show(slug, props(slug, "A"));
            for (const element of container.querySelectorAll("*")) {
                for (const { name, value } of element.attributes) {
                    if (!SENTINEL.test(value) || RELATION.test(name)) continue;
                    if (LISTED.get(slug)!.has(name)) reached += 1;
                    else unlisted.push(`${slug}: <${element.localName}> ${name}`);
                }
            }
            unmount();
        }
        expect([...new Set(unlisted)]).toEqual([]);
        // The sweep is not vacuous: listed attributes do carry the planted values.
        expect(reached).toBeGreaterThan(20);
    });

    test("a record switch leaves nothing of the last record, in an attribute or in text", async () => {
        const kept: string[] = [];
        const old = /zqA\d+q|917\d{3}/;
        for (const slug of SLUGS) {
            const { container, rerender, unmount } = show(slug, props(slug, "A"));
            await rerender(props(slug, "B"));
            for (const element of container.querySelectorAll("*")) {
                for (const { name, value } of element.attributes) {
                    if (old.test(value)) kept.push(`${slug}: ${element.localName} ${name}`);
                }
            }
            if (old.test(container.textContent ?? "")) kept.push(`${slug}: text`);
            unmount();
        }
        expect(kept).toEqual([]);
    });

    test("a masked record shows only its label and status words, from the start or masked later", async () => {
        const maskable = SLUGS.filter((slug) => source(slug).includes('"masked"'));
        expect(maskable.length).toBeGreaterThan(0);
        const shown: string[] = [];
        for (const slug of maskable) {
            for (const when of ["from the start", "after it was shown"]) {
                const values = props(slug, "A");
                const masked = { ...values, status: "masked" };
                const { container, rerender, unmount } = show(
                    slug,
                    when === "from the start" ? masked : { ...values, status: "final" },
                );
                if (when === "after it was shown") await rerender(masked);
                let rendered = container.innerHTML;
                // HC-C12: what it is (label) and why it is not shown (statusLabel).
                for (const words of [values.label, values.statusLabel])
                    rendered = rendered.split(String(words)).join("");
                if (SENTINEL.test(rendered))
                    shown.push(`${slug} ${when}: ${rendered.match(SENTINEL)![0]}`);
                unmount();
            }
        }
        expect(shown).toEqual([]);
    });

    test("no planted value is in a warning, a log line or an error", async () => {
        const said: string[] = [];
        for (const method of ["log", "info", "warn", "error", "debug"] as const) {
            vi.spyOn(console, method).mockImplementation((...args: unknown[]) => {
                said.push(args.map(String).join(" "));
            });
        }
        for (const slug of SLUGS) {
            // Once whole, and once with no `…Label` beside its value, which is what the development warnings are about.
            const unlabelled = (values: Record<string, unknown>) =>
                Object.fromEntries(
                    Object.entries(values).filter(([name]) => !/.Label$/.test(name)),
                );
            for (const values of [
                (run: "A" | "B") => props(slug, run),
                (run: "A" | "B") => unlabelled(props(slug, run)),
            ]) {
                try {
                    const { rerender, unmount } = show(slug, values("A"));
                    await rerender(values("B"));
                    unmount();
                } catch (error) {
                    said.push(String(error), (error as Error)?.stack ?? "");
                }
            }
        }
        // Vue's own development warnings print a component's props (PHI.md); what Lily itself says is checked.
        const ours = said.filter((line) => !line.startsWith("[Vue warn]"));
        // The sweep does reach Lily's warnings.
        expect(ours.length).toBeGreaterThan(0);
        expect(ours.filter((line) => SENTINEL.test(line))).toEqual([]);
    });
});
