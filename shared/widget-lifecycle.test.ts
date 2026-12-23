// @vitest-environment jsdom
import { afterEach, expect, test, vi } from "vitest";
import {
    attachGrid,
    attachMentions,
    attachRadioGroup,
    attachToolbar,
    attachTreePopup,
} from "./widget-keys";

afterEach(() => document.body.replaceChildren());
function mount(markup: string) {
    const root = document.createElement("div");
    root.innerHTML = markup;
    document.body.append(root);
    return root;
}
function press(el: Element, key: string) {
    return !el.dispatchEvent(
        new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }),
    );
}

test("a hidden dismiss button leaves Escape for the enclosing dialog", () => {
    const root = mount('<button>Save</button><button hidden class="cancel">Cancel</button>');
    const stop = attachToolbar(root, { dismiss: ".cancel" });
    expect(press(root.firstElementChild!, "Escape")).toBe(false);
    stop();
});

test("a click in an inner radio group leaves the outer checked item reachable", () => {
    const root = mount(
        '<button role="radio" aria-checked="true">A</button><div role="radiogroup"><button role="radio">B</button></div>',
    );
    const stop = attachRadioGroup(root);
    root.querySelector<HTMLElement>("[role=radiogroup] button")!.click();
    expect(root.firstElementChild!.getAttribute("aria-checked")).toBe("true");
    expect(root.firstElementChild!.getAttribute("tabindex")).toBe("0");
    stop();
});

test("a popup that is already open prepares collapsed groups and ignores hidden and disabled actions", () => {
    const root = mount(
        '<button class="tree-select-trigger" aria-expanded="true"></button><div class="tree-select-panel"><div role="treeitem" aria-expanded="false">A<div role="group"><div role="treeitem">B</div></div></div><div role="treeitem">C<div role="group"></div></div></div>',
    );
    root.className = "tree-select";
    const onOpen = vi.fn(),
        onSelect = vi.fn();
    const stop = attachTreePopup(root, { onOpen, onSelect });
    const button = root.querySelector("button")!;
    expect(root.querySelector<HTMLElement>("[role=group]")!.hidden).toBe(true);
    press(button, "ArrowDown");
    expect(onOpen).not.toHaveBeenCalled();
    const items = root.querySelectorAll<HTMLElement>("[role=treeitem]");
    expect(document.activeElement).toBe(items[0]);
    expect(press(items[1], "ArrowDown")).toBe(false);
    button.disabled = true;
    items[2].click();
    expect(onSelect).not.toHaveBeenCalled();
    stop();
});

test("a grid leaves tabindex updates inside controls and nested grids to their owners", async () => {
    const root = mount(
        '<table role="grid"><tbody><tr><td>A</td><td><button></button><table role="grid"><tbody><tr><td>Inner</td></tr></tbody></table></td></tr></tbody></table>',
    );
    const grid = root.querySelector("table")!;
    const stop = attachGrid(grid);
    const first = grid.querySelector("td")!;
    const button = grid.querySelector("button")!;
    const nested = grid.querySelector<HTMLElement>("table table td")!;
    nested.tabIndex = 0;
    button.tabIndex = -1;
    await Promise.resolve();
    expect(first.getAttribute("tabindex")).toBe("0");
    expect(button.tabIndex).toBe(-1);
    expect(nested.tabIndex).toBe(0);
    stop();
});

function mentions(detached = false) {
    const root = document.createElement("div");
    root.innerHTML =
        '<input role="combobox" aria-controls="suggestions" aria-expanded="false"><div id="suggestions" hidden><div role="option">Ann</div></div>';
    if (!detached) document.body.append(root);
    const input = root.querySelector("input")!;
    const option = root.querySelector<HTMLElement>("[role=option]")!;
    const onSelect = vi.fn();
    const stop = attachMentions(root, { onSelect });
    input.value = "@a";
    input.dispatchEvent(new Event("input"));
    press(input, "ArrowDown");
    return { input, option, stop, onSelect };
}
test.each([
    "hidden",
    "removed",
    "role",
    "id",
    "readonly",
    "closed",
    "aria-hidden",
    "active-id",
    "recycled",
    "text",
])("mention changes (%s) clear the active reference before the next key", async (change) => {
    const { input, option, stop } = mentions();
    expect(input.getAttribute("aria-activedescendant")).toBe(option.id);
    switch (change) {
        case "hidden":
            option.hidden = true;
            break;
        case "removed":
            option.remove();
            break;
        case "role":
            option.setAttribute("role", "presentation");
            break;
        case "id":
            option.id = "another";
            break;
        case "readonly":
            input.readOnly = true;
            break;
        case "closed":
            input.setAttribute("aria-expanded", "false");
            break;
        case "aria-hidden":
            option.setAttribute("aria-hidden", "true");
            break;
        case "active-id":
            input.removeAttribute("aria-activedescendant");
            break;
        case "recycled":
            option.dataset.value = "Ada";
            break;
        case "text":
            option.textContent = "Ada";
            break;
    }
    await Promise.resolve();
    expect(input.hasAttribute("aria-activedescendant")).toBe(false);
    expect(option.hasAttribute("data-active")).toBe(false);
    stop();
});

test("a recycled mention cannot be chosen by Enter before the observer runs", () => {
    const { input, option, stop, onSelect } = mentions();
    option.dataset.value = "Alice";
    expect(press(input, "Enter")).toBe(false);
    expect(input.value).toBe("@a");
    expect(onSelect).not.toHaveBeenCalled();
    stop();
});

test("changing the selection range or making an input read-only prevents insertion", () => {
    const { input, option, stop, onSelect } = mentions();
    expect(press(input, "Home")).toBe(false);
    input.setSelectionRange(0, 0);
    option.click();
    input.readOnly = true;
    input.setSelectionRange(2, 2);
    input.dispatchEvent(new Event("input"));
    option.click();
    expect(onSelect).not.toHaveBeenCalled();
    expect(input.value).toBe("@a");
    stop();
});

test("a detached mentions input resolves its own panel and keeps a stable suggestion through presentation changes", async () => {
    const { input, option, stop } = mentions(true);
    expect(option.hasAttribute("data-active")).toBe(true);
    option.append(document.createElement("span"));
    await Promise.resolve();
    expect(input.getAttribute("aria-activedescendant")).toBe(option.id);
    expect(press(input, "Enter")).toBe(true);
    expect(input.value).toBe("@Ann ");
    stop();
});

test("a server DOM without getRootNode can resolve the mentions panel", () => {
    const root = mount('<input aria-controls="people"><div id="people" hidden></div>');
    Object.defineProperty(root, "getRootNode", { value: undefined });
    const stop = attachMentions(root);
    const input = root.querySelector("input")!;
    input.value = "@";
    input.dispatchEvent(new Event("input"));
    expect(input.getAttribute("aria-expanded")).toBe("true");
    stop();
});

test("a toolbar can route forwarded keys through the owner document when getRootNode is absent", () => {
    const root = mount("<button>First</button><button>Last</button>");
    Object.defineProperty(root, "getRootNode", { value: undefined });
    const stop = attachToolbar(root);
    root.querySelector("button")!.focus();
    expect(press(root, "ArrowRight")).toBe(true);
    expect(document.activeElement).toBe(root.lastElementChild);
    stop();
});
