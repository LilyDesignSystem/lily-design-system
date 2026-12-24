import { createSSRApp, h, type App } from "vue";
import { afterEach, describe, expect, test, vi } from "vitest";
import { modules, nameOf, REQUIRED } from "./cases";

// Hydration (tasks.md P75-T3): each component's server HTML, written by render.ssr.ts, is put in the page and
// hydrated with createSSRApp and the same props. A component fails when Vue warns of a hydration mismatch (Vue then
// patches or replaces the server's DOM), or when any element the server rendered is gone afterwards.

const written = import.meta.glob<Record<string, string>>("./.out/server-html.json", {
    eager: true,
    import: "default",
});
const serverHtml: Record<string, string> = Object.values(written)[0] ?? {};

// A table part only parses inside its own parent: the HTML parser drops a `<tr>` or `<td>` put in a `<div>`.
function parentFor(html: string): HTMLElement {
    const tag = /<([a-z][a-z0-9-]*)/.exec(html)?.[1] ?? "";
    if (!["thead", "tbody", "tfoot", "tr", "td", "th"].includes(tag))
        return document.body.appendChild(document.createElement("div"));
    const table = document.body.appendChild(document.createElement("table"));
    if (tag === "thead" || tag === "tbody" || tag === "tfoot") return table;
    const body = table.appendChild(document.createElement("tbody"));
    return tag === "tr" ? body : body.appendChild(document.createElement("tr"));
}

let app: App | undefined;

afterEach(() => {
    app?.unmount();
    app = undefined;
    document.body.replaceChildren();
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
            const container = parentFor(html);
            container.innerHTML = html;
            // A browser mutes a parsed media element that has the `muted` attribute; jsdom leaves the property false.
            for (const media of container.querySelectorAll<HTMLMediaElement>(
                "video[muted], audio[muted]",
            ))
                media.muted = true;
            const serverElements = [...container.querySelectorAll("*")];
            const said: string[] = [];
            const record = (...args: unknown[]) => void said.push(args.map(String).join(" "));
            vi.spyOn(console, "warn").mockImplementation(record);
            vi.spyOn(console, "error").mockImplementation(record);
            app = createSSRApp({ render: () => h(component, REQUIRED[name] ?? {}) });
            app.config.warnHandler = (message) => record(message);
            app.mount(container);
            expect(
                said.filter((s) => /hydrat|mismatch/i.test(s)),
                "hydration warnings",
            ).toEqual([]);
            const dropped = serverElements.filter((element) => !container.contains(element));
            expect(
                dropped.map((element) => element.outerHTML.slice(0, 80)),
                "server elements Vue threw away",
            ).toEqual([]);
        });
    }
});

test.each(["RangeInput", "Slider"])(
    "%s keeps a pre-hydration edit and its original reset default",
    async (name) => {
        const { default: Subject } =
            name === "Slider"
                ? await import("../components/Slider.vue")
                : await import("../components/RangeInput.vue");
        const form = document.body.appendChild(document.createElement("form"));
        form.innerHTML = serverHtml[name];
        const field = form.querySelector("input")!;
        field.value = "75";
        const update = vi.fn();
        app = createSSRApp({ render: () => h(Subject, { "onUpdate:modelValue": update }) });
        app.mount(form);
        expect(form.querySelector("input")).toBe(field);
        expect(field.value).toBe("75");
        field.value = "85";
        field.dispatchEvent(new Event("input", { bubbles: true }));
        expect(update).toHaveBeenLastCalledWith(85);
        form.reset();
        await new Promise((resolve) => setTimeout(resolve, 0));
        expect(field.value).toBe("50");
        expect(update).toHaveBeenLastCalledWith(50);
    },
);

test("angle hydration announces a pre-hydration edit and the restored default", async () => {
    const { default: Subject } = await import("../components/AngleSliderRangeInput.vue");
    const form = document.body.appendChild(document.createElement("form"));
    form.innerHTML = serverHtml.AngleSliderRangeInput;
    const field = form.querySelector("input")!;
    field.value = "225";
    app = createSSRApp({ render: () => h(Subject) });
    app.mount(form);
    await Promise.resolve();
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
