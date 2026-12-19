// Closing by the backdrop, where focus goes on closing, and a mandatory alert dialog (tasks.md P85-T16).
import { describe, expect, it } from "vitest";
import { render } from "../test/render.js";
import { autoInit } from "./widget-init.js";

function setup(macro, params) {
    const { document } = render(macro, { label: "Filters", ...params });
    const { MouseEvent, Event } = document.defaultView;
    const dialog = document.querySelector("dialog");
    dialog.getBoundingClientRect = () => ({ left: 10, top: 10, right: 110, bottom: 110 });
    dialog.close = () => {
        dialog.removeAttribute("open");
        dialog.dispatchEvent(new Event("close"));
    };
    autoInit(document);
    dialog.setAttribute("open", "");
    const clickBackdrop = () => {
        for (const type of ["pointerdown", "click"])
            dialog.dispatchEvent(new MouseEvent(type, { clientX: 5, clientY: 50 }));
    };
    const cancel = new Event("cancel", { cancelable: true });
    return { document, dialog, clickBackdrop, cancel };
}

describe.each(["dialog", "drawer"])("%s closeOnBackdrop", (macro) => {
    it("closes on a click on the backdrop, only when asked", () => {
        const asked = setup(macro, { closeOnBackdrop: true });
        asked.clickBackdrop();
        expect(asked.dialog.hasAttribute("open")).toBe(false);
        const plain = setup(macro, {});
        expect(plain.dialog.hasAttribute("data-close-on-backdrop")).toBe(false);
        plain.clickBackdrop();
        expect(plain.dialog.hasAttribute("open")).toBe(true);
    });
});

it("a mandatory dialog never closes by its backdrop", () => {
    const { dialog, clickBackdrop } = setup("dialog", {
        closeOnBackdrop: true,
        dismissible: false,
    });
    clickBackdrop();
    expect(dialog.hasAttribute("open")).toBe(true);
});

it.each(["dialog", "alert-dialog"])(
    "%s returnFocus names the element focused on closing",
    (macro) => {
        const { document, dialog } = setup(macro, { returnFocus: "list" });
        const list = document.body.appendChild(document.createElement("button"));
        list.id = "list";
        dialog.close();
        expect(document.activeElement).toBe(list);
    },
);

it("alertDialog dismissible false refuses the native cancel request; by default it does not", () => {
    const fixed = setup("alert-dialog", { dismissible: false });
    expect(fixed.dialog.getAttribute("data-dismissible")).toBe("false");
    fixed.dialog.dispatchEvent(fixed.cancel);
    expect(fixed.cancel.defaultPrevented).toBe(true);
    const plain = setup("alert-dialog", {});
    plain.dialog.dispatchEvent(plain.cancel);
    expect(plain.cancel.defaultPrevented).toBe(false);
});
