// @vitest-environment jsdom
// The modal stack's fallback, for a browser without showModal() (tasks.md P96-T31, P96-T54).

import { afterEach, describe, expect, test, vi } from "vitest";
import { popModal, pushModal } from "./modal-stack";

const made: HTMLDialogElement[] = [];

function dialog(parent: Node, doc: Document = document): HTMLDialogElement {
    const node = doc.createElement("dialog");
    node.setAttribute("open", "");
    parent.appendChild(node);
    made.push(node);
    return node;
}

function add<K extends keyof HTMLElementTagNameMap>(
    parent: Node,
    tag: K,
): HTMLElementTagNameMap[K] {
    return parent.appendChild((parent.ownerDocument ?? document).createElement(tag));
}

const hidden = (el: Element) =>
    el.hasAttribute("inert") && el.getAttribute("aria-hidden") === "true";
const tick = () => new Promise((resolve) => setTimeout(resolve));

afterEach(() => {
    for (const node of made.splice(0)) popModal(node);
    document.body.innerHTML = "";
    vi.unstubAllGlobals();
});

describe("the fallback's page behind a modal", () => {
    test("is every element beside the path to the dialog, and gets its own values back", () => {
        const page = add(document.body, "main");
        const own = add(document.body, "aside");
        own.setAttribute("aria-hidden", "false");
        const script = add(document.body, "script");
        const wrapper = add(document.body, "div");
        const beside = add(wrapper, "p");
        const node = dialog(wrapper);

        pushModal(node, false);
        expect([page, own, beside].map(hidden)).toEqual([true, true, true]);
        expect([wrapper, node, script].map(hidden)).toEqual([false, false, false]);

        popModal(node);
        expect(page.hasAttribute("inert") || page.hasAttribute("aria-hidden")).toBe(false);
        expect(own.getAttribute("aria-hidden")).toBe("false");
        expect(beside.hasAttribute("inert")).toBe(false);
    });

    test("includes what surrounds a dialog inside a shadow root, inside and outside it", () => {
        const page = add(document.body, "main");
        const host = add(document.body, "div");
        const shadow = host.attachShadow({ mode: "open" });
        const inShadow = shadow.appendChild(document.createElement("button"));
        const style = shadow.appendChild(document.createElement("style"));
        const node = dialog(shadow);

        pushModal(node, false);
        expect([page, inShadow].map(hidden)).toEqual([true, true]);
        expect([host, node, style].map(hidden)).toEqual([false, false, false]);

        popModal(node);
        expect(page.hasAttribute("inert")).toBe(false);
        expect(inShadow.hasAttribute("inert")).toBe(false);
    });

    test("takes in a sibling added while the dialog is open", async () => {
        const node = dialog(document.body);
        pushModal(node, false);
        const late = add(document.body, "nav");
        await tick();
        expect(hidden(late)).toBe(true);
    });

    test("needs no MutationObserver to hide what is already there", () => {
        vi.stubGlobal("MutationObserver", undefined);
        const page = add(document.body, "main");
        const node = dialog(document.body);
        pushModal(node, false);
        expect(hidden(page)).toBe(true);
    });

    test("is left alone by a native modal, and by a dialog no longer in the page", () => {
        const page = add(document.body, "main");
        const native = dialog(document.body);
        pushModal(native, true);
        expect(page.hasAttribute("inert")).toBe(false);

        const gone = dialog(document.body);
        pushModal(gone, false);
        expect(hidden(page)).toBe(true);
        gone.remove();
        popModal(native);
        expect(page.hasAttribute("inert")).toBe(false);
    });

    test("stays within each dialog's own document", () => {
        const other = document.implementation.createHTMLDocument("other");
        const there = add(other.body, "main");
        const here = add(document.body, "main");
        const node = dialog(document.body);
        const away = dialog(other.body, other);
        pushModal(node, true);
        pushModal(away, false);
        expect(hidden(there)).toBe(true);
        expect(here.hasAttribute("inert")).toBe(false);
        expect(node.hasAttribute("inert")).toBe(false);
    });
});

describe("the modals beneath the top one", () => {
    test("are inert, and get their own value back", () => {
        const first = dialog(document.body);
        const second = dialog(document.body);
        second.setAttribute("inert", "");
        const third = dialog(document.body);
        for (const node of [first, second, third]) pushModal(node, true);
        expect([first, second, third].map((node) => node.hasAttribute("inert"))).toEqual([
            true,
            true,
            false,
        ]);

        popModal(third);
        expect([first, second].map((node) => node.hasAttribute("inert"))).toEqual([true, true]);
        popModal(second);
        expect(second.hasAttribute("inert")).toBe(true); // its own
        expect(first.hasAttribute("inert")).toBe(false);
    });

    test("never include one that holds the top one, whichever of the two opened first", () => {
        for (const childFirst of [true, false]) {
            const outer = dialog(document.body);
            const host = add(outer, "div");
            const inner = dialog(host.attachShadow({ mode: "open" }));
            for (const node of childFirst ? [inner, outer] : [outer, inner]) pushModal(node, true);
            expect([outer.hasAttribute("inert"), inner.hasAttribute("inert")]).toEqual([
                false,
                false,
            ]);
            popModal(inner);
            popModal(outer);
        }
    });

    test("opening one again moves it to the top", () => {
        const first = dialog(document.body);
        const second = dialog(document.body);
        pushModal(first, true);
        pushModal(second, true);
        pushModal(first, true);
        expect([first.hasAttribute("inert"), second.hasAttribute("inert")]).toEqual([false, true]);
    });

    test("a dialog in a fragment with no host is not looked for beyond it", () => {
        const loose = dialog(document.createDocumentFragment());
        const node = dialog(document.body);
        pushModal(loose, true);
        pushModal(node, true);
        expect(node.hasAttribute("inert")).toBe(false);
    });
});
