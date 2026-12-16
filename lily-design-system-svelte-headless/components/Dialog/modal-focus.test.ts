// modalDialog's focus contract (the Roadmaps audit, 2026-12-16): initial focus skips what cannot take it, moves in even
// where showModal is missing, can be chosen, and returns to a chosen element or to an opener found again by its id.
import { afterEach, describe, expect, test } from "vitest";
import { firstFocusable, modalDialog } from "./modal";

afterEach(() => {
    document.body.innerHTML = "";
});

function dialog(html: string, withShowModal = false): HTMLDialogElement {
    const node = document.createElement("dialog");
    node.innerHTML = html;
    if (!withShowModal) Object.defineProperty(node, "showModal", { value: undefined });
    document.body.append(node);
    return node;
}

function opener(id = "open"): HTMLButtonElement {
    const button = document.createElement("button");
    button.id = id;
    document.body.append(button);
    button.focus();
    return button;
}

describe("firstFocusable", () => {
    test("skips disabled, hidden, inert and closed-details content, but not a closed details' summary", () => {
        const node = dialog(`
            <button disabled>Disabled</button>
            <div hidden><button>Hidden</button></div>
            <div inert><button>Inert</button></div>
            <details><summary>More</summary><button>Inside</button></details>
            <button>Plain</button>`);
        expect(firstFocusable(node)?.textContent).toBe("More");
        node.querySelector("summary")!.remove();
        expect(firstFocusable(node)?.textContent).toBe("Plain");
    });

    test("an autofocus element wins, unless it cannot take focus", () => {
        const node = dialog(
            '<button>First</button><div hidden><input autofocus aria-label="x"></div>',
        );
        expect(firstFocusable(node)?.textContent).toBe("First");
        node.querySelector("div")!.hidden = false;
        expect(firstFocusable(node)?.localName).toBe("input");
    });
});

describe("modalDialog focus", () => {
    test("a modal dialog moves focus in by script where showModal is missing", () => {
        opener();
        const node = dialog("<div hidden><button>Hidden</button></div><button>OK</button>");
        modalDialog(node, true);
        expect(document.activeElement?.textContent).toBe("OK");
    });

    test("initialFocus chooses the element", () => {
        opener();
        const node = dialog("<button>Delete</button><button>Cancel</button>");
        modalDialog(node, { initialFocus: () => node.querySelectorAll("button")[1] });
        expect(document.activeElement?.textContent).toBe("Cancel");
    });

    test("returnFocus chooses where focus goes on closing", () => {
        opener();
        const other = document.createElement("button");
        document.body.append(other);
        const node = dialog("<button>OK</button>");
        const action = modalDialog(node, { returnFocus: other });
        action.destroy();
        expect(document.activeElement).toBe(other);
    });

    test("an opener re-rendered while the dialog was open is found again by its id", () => {
        const first = opener("row-3");
        const node = dialog("<button>OK</button>");
        const action = modalDialog(node, true);
        first.remove();
        const again = document.createElement("button");
        again.id = "row-3";
        document.body.append(again);
        action.destroy();
        expect(document.activeElement).toBe(again);
    });

    test("update with options and no modal keeps it modal", () => {
        const node = dialog("<button>OK</button>");
        const action = modalDialog(node, { modal: true });
        action.update({});
        expect(node.open).toBe(true);
    });
});
