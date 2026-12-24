// Hydration in a real browser (tasks.md P75-T3): every component's server HTML, written by the server-render test
// (ssr-tests/render.ssr.ts), is put in the page and hydrated with the same props. A component
// fails when Svelte warns or errors while hydrating, or when it throws any of the server's elements away and renders
// new ones, which is what Svelte does after a mismatch. Run `pnpm run test:ssr` first, as `bin/ci` does.
import { flushSync, hydrate, unmount } from "svelte";
import { afterEach, describe, expect, test, vi } from "vitest";
import { modules, nameOf, REQUIRED } from "../ssr-tests/cases";

const written = import.meta.glob<Record<string, string>>("../ssr-tests/.out/server-html.json", {
    eager: true,
    import: "default",
});
const serverHtml: Record<string, string> = Object.values(written)[0] ?? {};

// A table part only parses inside its own parent: the HTML parser drops a `<tr>` or `<td>` put in a `<div>`. Each
// is hydrated in the parent a consumer's table gives it.
function parentFor(html: string): HTMLElement {
    const tag = /<([a-z][a-z0-9-]*)/.exec(html)?.[1] ?? "";
    if (!["thead", "tbody", "tfoot", "tr", "td", "th"].includes(tag))
        return document.body.appendChild(document.createElement("div"));
    const table = document.body.appendChild(document.createElement("table"));
    if (tag === "thead" || tag === "tbody" || tag === "tfoot") return table;
    const body = table.appendChild(document.createElement("tbody"));
    return tag === "tr" ? body : body.appendChild(document.createElement("tr"));
}

let hydrated: Record<string, unknown> | undefined;
let container: HTMLElement | undefined;

afterEach(async () => {
    if (hydrated) await unmount(hydrated);
    hydrated = undefined;
    (container?.closest("table") ?? container)?.remove();
    container = undefined;
    vi.restoreAllMocks();
});

describe("hydration", () => {
    test("the server HTML was written first (pnpm run test:ssr)", () => {
        expect(Object.keys(serverHtml).length).toBe(Object.keys(modules).length);
    });

    for (const [path, load] of Object.entries(modules)) {
        const name = nameOf(path);
        test(name, async () => {
            const { default: component } = await load();
            const html = serverHtml[name];
            expect(html, "server HTML for " + name).toBeTypeOf("string");
            container = parentFor(html);
            container.innerHTML = html;
            const serverElements = [...container.querySelectorAll("*")];
            const said: string[] = [];
            vi.spyOn(console, "warn").mockImplementation(
                (...args) => void said.push(args.join(" ")),
            );
            vi.spyOn(console, "error").mockImplementation(
                (...args) => void said.push(args.join(" ")),
            );
            hydrated = hydrate(component, { target: container, props: REQUIRED[name] ?? {} });
            flushSync();
            expect(
                said.filter((s) => /hydrat/i.test(s)),
                "hydration warnings",
            ).toEqual([]);
            const dropped = serverElements.filter((element) => !container!.contains(element));
            expect(
                dropped.map((element) => element.outerHTML.slice(0, 80)),
                "server elements Svelte threw away",
            ).toEqual([]);
        });
    }
});

test.each(["RangeInput", "Slider"])(
    "%s keeps a pre-hydration edit and its original reset default",
    async (name) => {
        const { default: Subject } =
            name === "Slider"
                ? await import("../components/Slider/Slider.svelte")
                : await import("../components/RangeInput/RangeInput.svelte");
        const form = document.body.appendChild(document.createElement("form"));
        container = form;
        form.innerHTML = serverHtml[name];
        const field = form.querySelector("input")!;
        field.value = "75";
        let level = 50;
        hydrated = hydrate(Subject, {
            target: form,
            props: {
                get value() {
                    return level;
                },
                set value(next: number) {
                    level = next;
                },
            },
        });
        flushSync();
        expect(form.querySelector("input")).toBe(field);
        expect([level, field.valueAsNumber]).toEqual([75, 75]);
        form.reset();
        await new Promise((resolve) => setTimeout(resolve, 0));
        expect([level, field.valueAsNumber]).toEqual([50, 50]);
    },
);

test("angle hydration announces a pre-hydration edit and the restored default", async () => {
    const { default: Subject } =
        await import("../components/AngleSliderRangeInput/AngleSliderRangeInput.svelte");
    const form = document.body.appendChild(document.createElement("form"));
    container = form;
    form.innerHTML = serverHtml.AngleSliderRangeInput;
    const field = form.querySelector("input")!;
    field.value = "225";
    hydrated = hydrate(Subject, { target: form, props: {} });
    flushSync();
    const read = () => [
        field.value,
        field.getAttribute("aria-valuenow"),
        field.getAttribute("aria-valuetext"),
    ];
    expect(read()).toEqual(["225", "225", "225°"]);
    form.reset();
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(read()).toEqual(["0", "0", "0°"]);
});
