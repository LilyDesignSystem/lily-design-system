// modalDialog's initial focus in a real browser skips what CSS hides (tasks.md P87-T14): a non-modal dialog, where the
// focus is ours to move, never lands on a control under display: none or with visibility: hidden. checkVisibility path.
import { afterEach, expect, test } from "vitest";
import { isTopModal, modalDialog } from "../components/Dialog/modal";

afterEach(() => {
    document.body.innerHTML = "";
});

test("a non-modal dialog's first focus skips display none and visibility hidden", () => {
    const node = document.createElement("dialog");
    node.innerHTML = `
        <style>.gone { display: none } .ghost { visibility: hidden }</style>
        <div class="gone"><button>Under gone</button></div>
        <button class="ghost">Invisible</button>
        <button>Shown</button>`;
    document.body.append(node);
    const action = modalDialog(node, false);
    expect(document.activeElement?.textContent).toBe("Shown");
    action.destroy();
});

test("two real modals: the upper is on top until it closes", () => {
    const lower = document.createElement("dialog");
    const upper = document.createElement("dialog");
    lower.innerHTML = "<button>Lower</button>";
    upper.innerHTML = "<button>Upper</button>";
    document.body.append(lower, upper);
    const a = modalDialog(lower, true);
    const b = modalDialog(upper, true);
    expect(isTopModal(upper)).toBe(true);
    expect(isTopModal(lower)).toBe(false);
    b.destroy();
    expect(isTopModal(lower)).toBe(true);
    a.destroy();
});
