// The page behind a modal opened without showModal() (tasks.md P96-T31, ported from the Svelte catalog's
// Dialog/modal-focus.test.ts): every element beside the path from <body> to an open modal is inert and
// aria-hidden="true"; each element's own values come back only after the last fallback modal closes, in any order.
// jsdom has no showModal, so <lily-dialog> opens with the fallback here.
import { afterEach, describe, expect, test } from "vitest";

import { Dialog } from "./dialog.js";

if (!customElements.get("lily-dialog")) {
    customElements.define("lily-dialog", Dialog);
}

afterEach(() => {
    document.body.innerHTML = "";
});

// The page: one element with no values of its own, one with aria-hidden="false" and one already inert, then two
// dialogs, closed.
function page() {
    document.body.innerHTML =
        '<main><button>Behind</button></main><aside aria-hidden="false"></aside><nav inert></nav>' +
        '<lily-dialog label="Lower"><button>Lower</button></lily-dialog>' +
        '<lily-dialog label="Upper"><button>Upper</button></lily-dialog>';
    const [lowerHost, upperHost] = [...document.querySelectorAll("lily-dialog")] as HTMLElement[];
    return {
        els: [...document.body.children].slice(0, 3),
        lowerHost,
        upperHost,
        lower: lowerHost.querySelector("dialog")!,
        upper: upperHost.querySelector("dialog")!,
    };
}
const state = (els: Element[]) =>
    els.map((el) => [el.hasAttribute("inert"), el.getAttribute("aria-hidden")]);
const own = [
    [false, null],
    [false, "false"],
    [true, null],
];
const hidden = [
    [true, "true"],
    [true, "true"],
    [true, "true"],
];

describe("the page behind a fallback modal (P96-T31)", () => {
    test("is inert and aria-hidden while the modal is open, and gets its own values back", () => {
        const { els, lowerHost, lower, upperHost } = page();
        lowerHost.setAttribute("open", "");
        expect(state(els)).toEqual(hidden);
        expect(upperHost.getAttribute("aria-hidden")).toBe("true");
        expect(lowerHost.hasAttribute("aria-hidden")).toBe(false);
        expect(lower.hasAttribute("inert")).toBe(false);
        expect(lower.hasAttribute("aria-hidden")).toBe(false);
        lowerHost.removeAttribute("open");
        expect(state(els)).toEqual(own);
        expect(upperHost.hasAttribute("aria-hidden")).toBe(false);
    });

    test("out of order: the lower modal removed first leaves the page hidden; the last close restores it", () => {
        const { els, lowerHost, upperHost, lower, upper } = page();
        lowerHost.setAttribute("open", "");
        upperHost.setAttribute("open", "");
        expect(state(els)).toEqual(hidden);
        // The stack's own inert guards the lower modal; the page's aria-hidden is not put on it.
        expect(lower.hasAttribute("inert")).toBe(true);
        expect(lower.hasAttribute("aria-hidden")).toBe(false);
        lowerHost.remove();
        expect(state(els)).toEqual(hidden);
        expect(upper.hasAttribute("inert")).toBe(false);
        upperHost.removeAttribute("open");
        expect(state(els)).toEqual(own);
    });

    test("out of order with both still in the page: the lower closed first is hidden behind the upper", () => {
        const { els, lowerHost, upperHost } = page();
        lowerHost.setAttribute("open", "");
        upperHost.setAttribute("open", "");
        lowerHost.removeAttribute("open");
        expect(state(els)).toEqual(hidden);
        // Closed, the lower dialog is part of the page behind the upper one now.
        expect(lowerHost.hasAttribute("inert")).toBe(true);
        expect(lowerHost.getAttribute("aria-hidden")).toBe("true");
        upperHost.removeAttribute("open");
        expect(state(els)).toEqual(own);
        expect(lowerHost.hasAttribute("inert")).toBe(false);
        expect(lowerHost.hasAttribute("aria-hidden")).toBe(false);
    });

    test("in order: closing the upper keeps the page hidden behind the lower", () => {
        const { els, lowerHost, upperHost } = page();
        lowerHost.setAttribute("open", "");
        upperHost.setAttribute("open", "");
        upperHost.removeAttribute("open");
        expect(state(els)).toEqual(hidden);
        lowerHost.removeAttribute("open");
        expect(state(els)).toEqual(own);
    });

    test("an open modal moved in the document leaves the stack and comes back to it", () => {
        const { els, lowerHost } = page();
        lowerHost.setAttribute("open", "");
        lowerHost.remove();
        expect(state(els)).toEqual(own);
        document.body.append(lowerHost);
        expect(state(els)).toEqual(hidden);
        lowerHost.removeAttribute("open");
        expect(state(els)).toEqual(own);
    });

    test("the path to a modal nested in the page stays open; its siblings at every level are hidden", () => {
        document.body.innerHTML =
            '<header></header><div id="app"><p>Text</p><section id="host"><lily-dialog label="Confirm"><button>OK</button></lily-dialog></section></div>';
        const host = document.querySelector("lily-dialog")!;
        host.setAttribute("open", "");
        const at = (selector: string) =>
            document.querySelector(selector)!.getAttribute("aria-hidden");
        expect([at("header"), at("p"), at("#app"), at("#host")]).toEqual([
            "true",
            "true",
            null,
            null,
        ]);
        host.removeAttribute("open");
        expect([at("header"), at("p")]).toEqual([null, null]);
    });

    test("a native modal leaves the page to the browser", () => {
        const proto = HTMLDialogElement.prototype as unknown as { showModal?: () => void };
        proto.showModal = function (this: HTMLDialogElement) {
            this.setAttribute("open", "");
        };
        try {
            const { els, lowerHost } = page();
            lowerHost.setAttribute("open", "");
            expect(state(els)).toEqual(own);
            lowerHost.removeAttribute("open");
        } finally {
            delete proto.showModal;
        }
    });

    test("a non-modal dialog leaves the page alone", () => {
        const { els, lowerHost } = page();
        lowerHost.setAttribute("modal", "false");
        lowerHost.setAttribute("open", "");
        expect(state(els)).toEqual(own);
        lowerHost.removeAttribute("open");
        expect(state(els)).toEqual(own);
    });
});
