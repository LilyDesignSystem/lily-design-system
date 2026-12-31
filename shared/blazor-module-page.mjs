// A fresh page for the tests of a Blazor helper's JavaScript module (tests/js/*.test.mjs in each package, tasks.md P108-T1).
// jsdom comes from the JSDOM_PATH that bin/test-blazor-modules sets: the .NET packages have no node_modules of their own.
import path from "node:path";
import { pathToFileURL } from "node:url";

const { JSDOM } = await import(
    pathToFileURL(path.join(process.env.JSDOM_PATH, "lib/api.js")).href
).then((module) => module.default ?? module);
const GLOBALS = [
    "document",
    "location",
    "localStorage",
    "getComputedStyle",
    "Node",
    "Element",
    "HTMLElement",
    "HTMLInputElement",
    "Event",
    "KeyboardEvent",
    "MouseEvent",
    "MutationObserver",
];

/** Makes a new page the global one, and returns it. */
export function openPage(url = "https://example.org/", body = "") {
    const page = new JSDOM(`<!doctype html><html><head></head><body>${body}</body></html>`, {
        url,
        pretendToBeVisual: true,
    });
    globalThis.window = page.window;
    for (const name of GLOBALS)
        Object.defineProperty(globalThis, name, {
            configurable: true,
            writable: true,
            value: page.window[name],
        });
    return page;
}
