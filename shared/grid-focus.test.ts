// @vitest-environment jsdom
import { afterEach, expect, test } from "vitest";
import { attachGrid, attachToolbar, syncTabStops } from "./widget-keys";

const detach: Array<() => void> = [];
afterEach(() => {
    for (const remove of detach.splice(0)) remove();
    document.body.replaceChildren();
});
function grid() {
    document.body.innerHTML =
        '<table role="grid"><tbody><tr><td>A</td><td>B</td><td>C</td></tr></tbody></table>';
    const root = document.querySelector("table")!;
    detach.push(attachGrid(root));
    const cells = [...root.querySelectorAll("td")];
    cells[0].focus();
    return cells;
}
function press(el: HTMLElement, key: string, options: KeyboardEventInit = {}) {
    return el.dispatchEvent(
        new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true, ...options }),
    );
}

test.each(["hidden", "inert", "aria-hidden"])(
    "a key sees a synchronous %s change before the observer callback",
    (attribute) => {
        const [first, second, third] = grid();
        second.setAttribute(attribute, "true");
        expect(press(first, "ArrowRight")).toBe(false);
        expect(document.activeElement).toBe(third);
        expect(second.tabIndex).toBe(-1);
        second.removeAttribute(attribute);
        press(third, "ArrowLeft");
        expect(document.activeElement).toBe(second);
    },
);
test("hiding the entry cell from assistive technology reassigns the tab stop without moving focus", async () => {
    const cells = grid();
    const next = document.createElement("button");
    document.body.append(next);
    next.focus();
    cells[0].setAttribute("aria-hidden", "true");
    await Promise.resolve();
    expect(cells.map((cell) => cell.tabIndex)).toEqual([-1, 0, -1]);
    expect(document.activeElement).toBe(next);
});
test("moving into a cell ignores controls inside an aria-hidden wrapper", () => {
    const [first] = grid();
    first.innerHTML = '<div aria-hidden="true"><button>Copy</button></div><button>Open</button>';
    press(first, "F2");
    expect(document.activeElement).toBe(first.lastElementChild);
});
test.each([{ isComposing: true }, { keyCode: 229 }])(
    "the grid leaves IME keys alone (%o)",
    (options) => {
        const [first] = grid();
        expect(press(first, "ArrowRight", options)).toBe(true);
        expect(document.activeElement).toBe(first);
    },
);
test("toolbar navigation skips actions excluded from the accessibility tree", () => {
    document.body.innerHTML =
        '<div role="toolbar"><button>A</button><span aria-hidden="true"><button>B</button></span><button>C</button></div>';
    const root = document.querySelector("div")!;
    detach.push(attachToolbar(root));
    syncTabStops(root, "toolbar");
    const [first, , third] = root.querySelectorAll("button");
    first.focus();
    press(first, "ArrowRight");
    expect(document.activeElement).toBe(third);
});
