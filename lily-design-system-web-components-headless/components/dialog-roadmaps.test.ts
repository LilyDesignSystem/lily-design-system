// Dialog from the Roadmaps integration (tasks.md P85-T20, the Web Components port of P85-T19): a mandatory dialog, a
// heading as its name, the dialog kept open when its name changes, and focus kept in a dialog on top. The element keeps
// its <dialog> in the page and listens for no close event, so a late close has nothing to reach.
import { afterEach, describe, expect, test } from "vitest";

import { Dialog } from "./dialog.js";

if (!customElements.get("lily-dialog")) customElements.define("lily-dialog", Dialog);

afterEach(() => {
    document.body.innerHTML = "";
});

function add(html: string): HTMLElement {
    const holder = document.createElement("div");
    holder.innerHTML = html;
    const host = holder.firstElementChild as HTMLElement;
    document.body.append(host);
    return host;
}

describe("Dialog (P85-T20)", () => {
    test('dismissible="false": Escape and the native cancel request leave it open', () => {
        const host = add(
            '<lily-dialog label="Session expired" dismissible="false" open><a href="/sign-in">Sign in</a></lily-dialog>',
        );
        const dialog = host.querySelector("dialog")!;
        let closed = 0;
        host.addEventListener("lily-close", () => closed++);
        const escape = new KeyboardEvent("keydown", {
            key: "Escape",
            bubbles: true,
            cancelable: true,
        });
        dialog.dispatchEvent(escape);
        const cancel = new Event("cancel", { cancelable: true });
        dialog.dispatchEvent(cancel);
        expect(escape.defaultPrevented).toBe(true);
        expect(cancel.defaultPrevented).toBe(true);
        expect(host.hasAttribute("open")).toBe(true);
        expect(dialog.open).toBe(true);
        expect(closed).toBe(0);
        host.removeAttribute("open");
        expect(dialog.open).toBe(false);
    });

    test("a visible heading names it through aria-labelledby, with no empty aria-label", () => {
        const host = add(
            '<lily-dialog label="" aria-labelledby="member-heading" open><h2 id="member-heading">Ychwanegu aelod</h2></lily-dialog>',
        );
        const dialog = host.querySelector("dialog")!;
        expect(dialog.hasAttribute("aria-label")).toBe(false);
        expect(dialog.getAttribute("aria-labelledby")).toBe("member-heading");
    });

    test("changing the name keeps the same dialog open", () => {
        const host = add('<lily-dialog label="Edit member" open>Body</lily-dialog>');
        const dialog = host.querySelector("dialog")!;
        host.setAttribute("label", "Golygu aelod");
        expect(host.querySelector("dialog")).toBe(dialog);
        expect(dialog.open).toBe(true);
        expect(dialog.getAttribute("aria-label")).toBe("Golygu aelod");
    });

    test("closing a dialog beneath leaves focus in the dialog on top; alone, it returns focus to the opener", () => {
        const opener = add("<button>Open</button>");
        opener.focus();
        const lower = add('<lily-dialog label="Form" open>Form</lily-dialog>');
        const top = add('<lily-dialog label="Recovery" open><button>Retry</button></lily-dialog>');
        const retry = top.querySelector("button")!;
        retry.focus();
        lower.removeAttribute("open");
        expect(document.activeElement).toBe(retry);
        top.removeAttribute("open");
        opener.focus();
        const again = add('<lily-dialog label="Again" open><button>Save</button></lily-dialog>');
        again.querySelector("button")!.focus();
        again.removeAttribute("open");
        expect(document.activeElement).toBe(opener);
    });
});
