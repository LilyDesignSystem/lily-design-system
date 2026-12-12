import { hydrate } from "@solidjs/web";
import { afterEach, describe, expect, test, vi } from "vitest";
import { componentOf, modules, nameOf, REQUIRED } from "./cases";

// Hydration (tasks.md P75-T3): each component's server HTML, written by render.ssr.tsx, is put in the page and
// hydrated with Solid's hydrate and the same props. A component fails when hydration throws or warns (Solid cannot
// find a server node it expects), or when any element the server rendered is gone afterwards.

const written = import.meta.glob<Record<string, string>>("./.out/server-html.json", {
    eager: true,
    import: "default",
});
const serverHtml: Record<string, string> = Object.values(written)[0] ?? {};
const bootstrap = Object.values(
    import.meta.glob<string>("./.out/hydration-script.html", {
        eager: true,
        query: "?raw",
        import: "default",
    }),
)[0];

// Run Solid's own bootstrap script, as the page's head would before the client code loads. A page hydrates once, and
// Solid keeps its hydration state in that global, so each component starts from a fresh one.
function bootPage() {
    delete (globalThis as { _$HY?: unknown })._$HY;
    if (bootstrap) new Function(/<script[^>]*>([\s\S]*)<\/script>/.exec(bootstrap)?.[1] ?? "")();
}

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

let dispose: (() => void) | undefined;

afterEach(() => {
    dispose?.();
    dispose = undefined;
    document.body.replaceChildren();
    vi.restoreAllMocks();
});

describe("hydration", () => {
    test("the server HTML was written first (pnpm run test:ssr)", () => {
        expect(Object.keys(serverHtml).length).toBe(Object.keys(modules).length);
    });

    test("the server wrote Solid's bootstrap script, and it runs", () => {
        expect(bootstrap).toMatch(/<script/);
        bootPage();
        expect((globalThis as { _$HY?: unknown })._$HY).toBeTruthy();
    });

    test("the server HTML carries hydration keys", () => {
        expect(serverHtml.Badge).toMatch(/_hk=/);
    });

    for (const [path, load] of Object.entries(modules)) {
        const name = nameOf(path);
        test(name, async () => {
            const component = componentOf(await load(), name);
            const html = serverHtml[name];
            expect(html, "server HTML for " + name).toBeTypeOf("string");
            bootPage();
            const container = parentFor(html);
            container.innerHTML = html;
            for (const media of container.querySelectorAll<HTMLMediaElement>(
                "video[muted], audio[muted]",
            ))
                media.muted = true;
            const serverElements = [...container.querySelectorAll("*")];
            const said: string[] = [];
            const record = (...args: unknown[]) => void said.push(args.map(String).join(" "));
            vi.spyOn(console, "warn").mockImplementation(record);
            vi.spyOn(console, "error").mockImplementation(record);
            dispose = hydrate(() => component(REQUIRED[name] ?? {}), container);
            expect(
                said.filter((s) => /hydrat|mismatch|template/i.test(s)),
                "hydration warnings",
            ).toEqual([]);
            const dropped = serverElements.filter((element) => !container.contains(element));
            expect(
                dropped.map((element) => element.outerHTML.slice(0, 80)),
                "server elements Solid threw away",
            ).toEqual([]);
        });
    }
});
