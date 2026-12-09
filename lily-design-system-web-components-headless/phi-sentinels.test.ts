// Where a planted value goes (tasks.md P50-T9): an independent, rendered check of the healthcare custom elements against
// phi-attributes.tsv (copied here from the repository root by bin/sync) and PHI.md. bin/check-phi-attributes reads source; this
// renders each element in the DOM with a synthetic sentinel in every attribute it reads, then looks at every attribute and
// every text node it produced, through a record switch and through any warning or error.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import "./index.js";

const LISTED = new Map<string, Set<string>>();
for (const line of readFileSync(join(import.meta.dirname, "phi-attributes.tsv"), "utf8").split(
    "\n",
)) {
    if (!line || line.startsWith("#")) continue;
    const [slug, attribute] = line.split("\t");
    if (!LISTED.has(slug)) LISTED.set(slug, new Set());
    LISTED.get(slug)!.add(attribute);
}
const SLUGS = [...LISTED.keys()].sort();
// Relations between elements, built from the consumer's own id, are skipped, as bin/check-phi-attributes skips them.
const RELATION = /^(id|for|aria-labelledby|aria-describedby|aria-controls)$/;
// PHI.md: these read their value once and remove it from the host.
const READ_ONCE: Record<string, string[]> = {
    "age-view": ["value", "duration"],
    "duration-view": ["value", "duration"],
    "date-time-view": ["value"],
};
const SENTINEL = /zq[AB]\d+q/;

/** The attributes an element reads: those it observes, and those it handles once when it upgrades (its HANDLED set). */
function inputs(slug: string): string[] {
    const observed: string[] =
        (customElements.get(`lily-${slug}`) as unknown as { observedAttributes?: string[] })
            ?.observedAttributes ?? [];
    const source = readFileSync(join(import.meta.dirname, "components", `${slug}.ts`), "utf8");
    const handled = /const HANDLED = new Set\(\[([^\]]*)\]/.exec(source)?.[1] ?? "";
    const names = [...observed, ...[...handled.matchAll(/"([a-z-]+)"/g)].map((m) => m[1])];
    return [...new Set(names)].filter((name) => name !== "class");
}

function plant(
    slug: string,
    run: "A" | "B",
): { box: HTMLElement; host: HTMLElement; names: string[] } {
    const box = document.createElement("div");
    const host = document.createElement(`lily-${slug}`);
    const names = inputs(slug);
    names.forEach((name, i) => host.setAttribute(name, `zq${run}${i}q`));
    document.body.append(box);
    box.append(host);
    return { box, host, names };
}

/** Every attribute under box that holds a sentinel, except one the consumer set on a host that is still there. */
function carriers(
    box: HTMLElement,
    host: HTMLElement,
    names: string[],
): { element: Element; name: string }[] {
    const found: { element: Element; name: string }[] = [];
    for (const element of box.querySelectorAll("*")) {
        for (const attribute of element.attributes) {
            if (!SENTINEL.test(attribute.value)) continue;
            if (element === host && names.includes(attribute.name)) continue;
            found.push({ element, name: attribute.name });
        }
    }
    return found;
}

const settle = () => new Promise((resolve) => setTimeout(resolve, 0));

// An element applies attribute changes in a microtask (lib/live-element.ts), so an error it raises there, such as
// international-patient-summary's missing-heading error, is not thrown to the caller. Catch it, to read its message.
// An error raised as an element is added (connectedCallback) is reported to the window, not thrown: record and handle it too.
let raised: string[] = [];
const onWindowError = (event: ErrorEvent) => {
    raised.push(String(event.message), String(event.error), (event.error as Error)?.stack ?? "");
    event.preventDefault();
};
beforeEach(() => {
    raised = [];
    window.addEventListener("error", onWindowError);
    const queue = globalThis.queueMicrotask.bind(globalThis);
    vi.spyOn(globalThis, "queueMicrotask").mockImplementation((callback: VoidFunction) =>
        queue(() => {
            try {
                callback();
            } catch (error) {
                raised.push(String(error), (error as Error)?.stack ?? "");
            }
        }),
    );
});

afterEach(() => {
    window.removeEventListener("error", onWindowError);
    document.body.innerHTML = "";
    vi.restoreAllMocks();
});

describe("planted values (PHI.md, phi-attributes.tsv)", () => {
    test("every healthcare component listed in phi-attributes.tsv is a custom element here", () => {
        expect(SLUGS.filter((slug) => !customElements.get(`lily-${slug}`))).toEqual([]);
    });

    test("a planted value reaches only the attributes phi-attributes.tsv lists for its component", async () => {
        const unlisted: string[] = [];
        let reached = 0;
        for (const slug of SLUGS) {
            const { box, host, names } = plant(slug, "A");
            await settle();
            for (const { element, name } of carriers(box, host, names)) {
                if (RELATION.test(name)) continue;
                if (LISTED.get(slug)!.has(name)) reached += 1;
                else
                    unlisted.push(
                        `${slug}: <${element.localName} class="${element.getAttribute("class") ?? ""}"> ${name}`,
                    );
            }
            box.remove();
        }
        expect(unlisted).toEqual([]);
        // The sweep is not vacuous: listed attributes do carry the planted values.
        expect(reached).toBeGreaterThan(20);
    });

    test.each(Object.entries(READ_ONCE))(
        "%s renders its value and leaves none of it on the host",
        async (slug, removed) => {
            const { host, names } = plant(slug, "A");
            await settle();
            for (const name of removed) expect(host.hasAttribute(name), name).toBe(false);
            // The value is still shown, in the text or a listed attribute (age-view's and duration-view's text, date-time-view's datetime).
            expect(host.innerHTML).toContain(`zqA${names.indexOf("value")}q`);
        },
    );

    test("a record switch leaves nothing of the last record, in an attribute or in text", async () => {
        const kept: string[] = [];
        for (const slug of SLUGS) {
            const { box, host, names } = plant(slug, "A");
            await settle();
            // Elements that replace themselves on upgrade are given a new record by being rendered again, not switched.
            if (!host.isConnected) {
                box.remove();
                continue;
            }
            names.forEach((name, i) => host.setAttribute(name, `zqB${i}q`));
            await settle();
            for (const element of [box, ...box.querySelectorAll("*")]) {
                for (const attribute of element.attributes) {
                    if (/zqA\d+q/.test(attribute.value))
                        kept.push(`${slug}: ${element.localName} ${attribute.name}`);
                }
            }
            if (/zqA\d+q/.test(box.textContent ?? "")) kept.push(`${slug}: text`);
            box.remove();
        }
        expect(kept).toEqual([]);
    });

    test("a masked record shows none of its planted values, from the start or masked after it was shown", async () => {
        const maskable = SLUGS.filter((slug) =>
            readFileSync(join(import.meta.dirname, "components", `${slug}.ts`), "utf8").includes(
                '"masked"',
            ),
        );
        expect(maskable.length).toBeGreaterThan(0);
        const shown: string[] = [];
        for (const slug of maskable) {
            for (const when of ["from the start", "after it was shown"]) {
                const box = document.createElement("div");
                const host = document.createElement(`lily-${slug}`);
                const names = inputs(slug).filter((name) => name !== "status");
                names.forEach((name, i) => host.setAttribute(name, `zqA${i}q`));
                host.setAttribute("status", when === "from the start" ? "masked" : "final");
                document.body.append(box);
                box.append(host);
                await settle();
                if (when === "after it was shown") {
                    host.setAttribute("status", "masked");
                    await settle();
                }
                // HC-C12: a masked result shows only its words, what it is (label) and why it is not shown (status-label).
                let rendered = [...host.children].map((child) => child.outerHTML).join("");
                for (const words of ["label", "status-label"])
                    rendered = rendered.replaceAll(`zqA${names.indexOf(words)}q`, "");
                if (SENTINEL.test(rendered))
                    shown.push(`${slug} ${when}: ${rendered.match(SENTINEL)![0]}`);
                box.remove();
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
            try {
                const { box, host, names } = plant(slug, "A");
                await settle();
                names.forEach((name, i) => host.setAttribute(name, `zqB${i}q`));
                await settle();
                box.remove();
            } catch (error) {
                said.push(String(error), (error as Error)?.stack ?? "");
            }
        }
        // The sweep does reach an error: international-patient-summary refuses planted headings.
        expect(raised.length).toBeGreaterThan(0);
        expect([...said, ...raised].filter((line) => SENTINEL.test(line))).toEqual([]);
    });
});
