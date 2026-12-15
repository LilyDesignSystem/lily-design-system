import { afterEach, describe, expect, test } from "vitest";
import "./index.js";
import type { RecordEditorDialog } from "./record-editor-dialog.js";

afterEach(() => {
    document.body.innerHTML = "";
});

function setup(attrs: Record<string, string> = {}) {
    const el = document.createElement("lily-record-editor-dialog") as RecordEditorDialog;
    el.setAttribute("heading", "Edit roadmap");
    el.setAttribute("close-label", "Close");
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    el.innerHTML = '<label for="t">Title</label><input id="t" />';
    const requests: string[] = [];
    el.addEventListener("requestclose", (event) =>
        requests.push((event as CustomEvent).detail.reason),
    );
    document.body.append(el);
    const dialog = el.querySelector("dialog")!;
    return { el, dialog, requests };
}

describe("RecordEditorDialog", () => {
    test("a dialog named by its heading, with data-placement, its children in the body, closed until open", () => {
        const { el, dialog } = setup({ placement: "side" });
        expect(dialog.className).toBe("record-editor-dialog");
        expect(dialog.open).toBe(false);
        expect(dialog.dataset.placement).toBe("side");
        expect(dialog.getAttribute("aria-modal")).toBe("true");
        const heading = el.querySelector("h2")!;
        expect(dialog.getAttribute("aria-labelledby")).toBe(heading.id);
        expect(heading.textContent).toBe("Edit roadmap");
        expect(el.body.querySelector("#t")).toBeTruthy();
        el.setAttribute("placement", "center");
        expect(dialog.dataset.placement).toBe("center");
        expect(el.querySelector("dialog")).toBe(dialog);
    });

    test("open shows it modally and focuses the first field, not the close button", () => {
        const { el, dialog } = setup();
        el.open = true;
        expect(dialog.open).toBe(true);
        expect(document.activeElement).toBe(el.querySelector("#t"));
    });

    test("the close button and Escape request closing with a reason; the dialog stays open", () => {
        const { el, dialog, requests } = setup();
        el.open = true;
        el.querySelector<HTMLButtonElement>(".record-editor-dialog-close")!.click();
        expect(requests).toEqual(["close"]);
        const escape = new Event("cancel", { cancelable: true });
        dialog.dispatchEvent(escape);
        expect(requests).toEqual(["close", "escape"]);
        expect(escape.defaultPrevented).toBe(true);
        expect(dialog.open).toBe(true);
    });

    test("busy refuses both requests", () => {
        const { el, dialog, requests } = setup();
        el.open = true;
        el.busy = true;
        const close = el.querySelector<HTMLButtonElement>(".record-editor-dialog-close")!;
        expect(close.getAttribute("aria-disabled")).toBe("true");
        expect(dialog.getAttribute("aria-busy")).toBe("true");
        close.click();
        dialog.dispatchEvent(new Event("cancel", { cancelable: true }));
        expect(requests).toEqual([]);
    });

    test("closing returns focus to the opener, or to the fallback when the opener is gone", () => {
        const opener = document.createElement("button");
        const fallback = document.createElement("h1");
        fallback.tabIndex = -1;
        document.body.append(opener, fallback);
        const { el } = setup();
        el.returnFocus = () => fallback;
        opener.focus();
        el.open = true;
        el.open = false;
        expect(document.activeElement).toBe(opener);

        opener.focus();
        el.open = true;
        opener.remove();
        el.open = false;
        expect(document.activeElement).toBe(fallback);
    });

    test("a close the dialog did not ask for is undone while open is set", () => {
        const { el, dialog } = setup();
        el.open = true;
        dialog.close();
        expect(dialog.open).toBe(true);
    });

    test("heading-level picks the heading element; closeIcon and actions are the caller's", () => {
        const { el } = setup({ "heading-level": "3" });
        expect(el.querySelector("h3")!.textContent).toBe("Edit roadmap");
        el.setAttribute("heading-level", "9");
        expect(el.querySelector("h2")).toBeTruthy();
        const icon = document.createElement("span");
        el.closeIcon = icon;
        expect(el.querySelector(".record-editor-dialog-close")!.firstChild).toBe(icon);
        const footer = document.createElement("p");
        el.actions = footer;
        expect(el.querySelector(".record-editor-dialog-actions")!.firstChild).toBe(footer);
        expect(el.querySelector("svg")).toBeNull();
    });
});
