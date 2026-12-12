import { act, createElement, type ComponentType } from "react";
import { hydrateRoot, type Root } from "react-dom/client";
import { afterEach, describe, expect, test, vi } from "vitest";
import { modules, nameOf, REQUIRED } from "./cases";

// Hydration (tasks.md P75-T3): each component's server HTML, written by render.ssr.tsx, is put in the page and
// hydrated with hydrateRoot and the same props. A component fails when React reports a recoverable error or logs a
// hydration warning (a mismatch makes React throw the server's HTML away and render on the client), or when any
// element the server rendered is gone afterwards.

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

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

let root: Root | undefined;

afterEach(() => {
    act(() => root?.unmount());
    root = undefined;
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
            const module = await load();
            const component = (module.default ?? module[name]) as ComponentType<
                Record<string, unknown>
            >;
            const html = serverHtml[name];
            expect(html, "server HTML for " + name).toBeTypeOf("string");
            const container = parentFor(html);
            container.innerHTML = html;
            // A browser mutes a parsed media element that has the `muted` attribute (HTML: "the muted content
            // attribute"); jsdom leaves the property false, and React compares the property, so do what the parser does.
            for (const media of container.querySelectorAll<HTMLMediaElement>(
                "video[muted], audio[muted]",
            ))
                media.muted = true;
            const serverElements = [...container.querySelectorAll("*")];
            const said: string[] = [];
            vi.spyOn(console, "error").mockImplementation(
                (...args) => void said.push(args.join(" ")),
            );
            await act(async () => {
                root = hydrateRoot(container, createElement(component, REQUIRED[name] ?? {}), {
                    onRecoverableError: (error) => void said.push(String(error)),
                });
            });
            expect(
                said.filter((s) => /hydrat|did not match|server/i.test(s)),
                "hydration errors",
            ).toEqual([]);
            const dropped = serverElements.filter((element) => !container.contains(element));
            expect(
                dropped.map((element) => element.outerHTML.slice(0, 80)),
                "server elements React threw away",
            ).toEqual([]);
        });
    }
});
