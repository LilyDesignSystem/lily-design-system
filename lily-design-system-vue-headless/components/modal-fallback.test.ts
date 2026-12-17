// The page behind a modal opened without showModal() (tasks.md P96-T31, ported from the Svelte catalog's
// Dialog/modal-focus.test.ts): every element beside the path from <body> to an open modal is inert and
// aria-hidden="true"; each element's own values come back only after the last fallback modal closes, in any order.
// jsdom has no showModal, so Dialog opens with the fallback here.
import { render } from "@testing-library/vue";
import { afterEach, describe, expect, test } from "vitest";
import { defineComponent, h } from "vue";

import Dialog from "./Dialog.vue";

afterEach(() => {
    document.body.innerHTML = "";
});

// The page: one element with no values of its own, one with aria-hidden="false" and one already inert, and a host
// for the dialogs.
function page() {
    document.body.innerHTML =
        '<main><button>Behind</button></main><aside aria-hidden="false"></aside><nav inert></nav><div id="host"></div>';
    const host = document.getElementById("host")!;
    return { els: [...document.body.children].slice(0, 3), host };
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

const Two = defineComponent({
    props: { lower: Boolean, upper: Boolean },
    setup(props) {
        return () => [
            h(Dialog, { label: "Lower", open: props.lower }, () => h("button", "Lower")),
            h(Dialog, { label: "Upper", open: props.upper }, () => h("button", "Upper")),
        ];
    },
});

const one = (open: boolean, modal = true) => ({
    props: { label: "Confirm", open, modal },
    slots: { default: "<button>OK</button>" },
});

describe("the page behind a fallback modal (P96-T31)", () => {
    test("is inert and aria-hidden while the modal is open, and gets its own values back", async () => {
        const { els, host } = page();
        const { rerender } = render(Dialog, { ...one(true), container: host });
        const node = host.querySelector("dialog")!;
        expect(state(els)).toEqual(hidden);
        expect(node.hasAttribute("inert")).toBe(false);
        expect(node.hasAttribute("aria-hidden")).toBe(false);
        expect(host.hasAttribute("aria-hidden")).toBe(false);
        await rerender({ open: false });
        expect(state(els)).toEqual(own);
    });

    test("out of order: the lower modal closed first leaves the page hidden; the last close restores it", async () => {
        const { els, host } = page();
        const { rerender } = render(Two, { props: { lower: true, upper: true }, container: host });
        const [lower, upper] = [...host.querySelectorAll("dialog")];
        expect(state(els)).toEqual(hidden);
        // The stack's own inert guards the lower modal; the page's aria-hidden is not put on it.
        expect(lower.hasAttribute("inert")).toBe(true);
        expect(lower.hasAttribute("aria-hidden")).toBe(false);
        await rerender({ lower: false, upper: true });
        expect(state(els)).toEqual(hidden);
        expect(upper.hasAttribute("inert")).toBe(false);
        await rerender({ lower: false, upper: false });
        expect(state(els)).toEqual(own);
    });

    test("in order: closing the upper keeps the page hidden behind the lower", async () => {
        const { els, host } = page();
        const { rerender } = render(Two, { props: { lower: true, upper: true }, container: host });
        const lower = host.querySelector("dialog")!;
        await rerender({ lower: true, upper: false });
        expect(state(els)).toEqual(hidden);
        expect(lower.hasAttribute("inert")).toBe(false);
        await rerender({ lower: false, upper: false });
        expect(state(els)).toEqual(own);
    });

    test("the path to a modal nested in the page stays open; its siblings at every level are hidden", () => {
        document.body.innerHTML =
            '<header></header><div id="app"><p>Text</p><section id="host"></section></div>';
        const host = document.getElementById("host")!;
        const { unmount } = render(Dialog, { ...one(true), container: host });
        const at = (selector: string) =>
            document.querySelector(selector)!.getAttribute("aria-hidden");
        expect([at("header"), at("p"), at("#app"), at("#host")]).toEqual([
            "true",
            "true",
            null,
            null,
        ]);
        unmount();
        expect([at("header"), at("p")]).toEqual([null, null]);
    });

    test("a native modal leaves the page to the browser", () => {
        const { els, host } = page();
        const proto = HTMLDialogElement.prototype as unknown as { showModal?: () => void };
        proto.showModal = function (this: HTMLDialogElement) {
            this.setAttribute("open", "");
        };
        try {
            const { unmount } = render(Dialog, { ...one(true), container: host });
            expect(state(els)).toEqual(own);
            unmount();
        } finally {
            delete proto.showModal;
        }
    });

    test("a non-modal dialog leaves the page alone", () => {
        const { els, host } = page();
        const { unmount } = render(Dialog, { ...one(true, false), container: host });
        expect(state(els)).toEqual(own);
        unmount();
        expect(state(els)).toEqual(own);
    });
});
