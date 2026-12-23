// @vitest-environment jsdom
import { afterEach, expect, test, vi } from "vitest";
import { attachFileTree, trackTreeItems } from "./file-tree-keys";

afterEach(() => {
    document.body.replaceChildren();
    vi.useRealTimers();
});

function mount() {
    const tree = document.body.appendChild(document.createElement("ul"));
    tree.setAttribute("role", "tree");
    tree.innerHTML = `
        <li role="treeitem" aria-expanded="false">
            <span aria-hidden="true">+</span><span>Archive</span>
            <ul role="group"><li role="treeitem">Notes</li></ul>
        </li>
        <li role="treeitem" aria-label="April"></li>
        <li role="treeitem" aria-expanded="false">Drafts</li>`;
    const [folder, child, file, empty] = tree.querySelectorAll<HTMLElement>('[role="treeitem"]');
    const detach = attachFileTree(tree);
    return { tree, folder, child, file, empty, detach };
}

function press(item: HTMLElement, key: string, init: KeyboardEventInit = {}) {
    return !item.dispatchEvent(
        new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true, ...init }),
    );
}

test("a nested tree owns its tab stop and keys independently", async () => {
    const outer = mount();
    const inner = mount();
    outer.file.append(inner.tree);
    outer.file.focus();
    inner.folder.focus();
    press(inner.folder, "End");
    await Promise.resolve();
    expect(document.activeElement).toBe(inner.empty);
    expect(inner.empty.tabIndex).toBe(0);
    expect(outer.file.tabIndex).toBe(0);
    inner.detach();
    expect(press(inner.empty, "Home")).toBe(false);
    expect(document.activeElement).toBe(inner.empty);
    outer.file.focus();
    press(outer.file, "ArrowDown");
    expect(document.activeElement).toBe(outer.empty);
    outer.detach();
});

test("detaching cancels pending repairs and releases focus and keyboard handling", async () => {
    const { folder, file, detach } = mount();
    folder.focus();
    folder.tabIndex = -1;
    detach();
    file.focus();
    expect(press(file, "ArrowUp")).toBe(false);
    await Promise.resolve();
    expect(document.activeElement).toBe(file);
    expect(file.tabIndex).toBe(-1);
    expect(folder.tabIndex).toBe(-1);
});

test("external edits repair duplicate tab stops without stealing focus", async () => {
    const { folder, child, file, empty, detach } = mount();
    const outside = document.body.appendChild(document.createElement("button"));
    outside.focus();
    file.tabIndex = 0;
    await Promise.resolve();
    expect(folder.tabIndex).toBe(0);
    expect(file.tabIndex).toBe(-1);
    folder.setAttribute("inert", "");
    empty.setAttribute("aria-selected", "true");
    await Promise.resolve();
    expect(empty.tabIndex).toBe(0);
    expect(document.activeElement).toBe(outside);
    expect(press(child, "Home")).toBe(false);
    empty.focus();
    empty.setAttribute("aria-disabled", "true");
    await Promise.resolve();
    expect(document.activeElement).toBe(file);
    detach();
});

test("a document without a window refreshes the item order on demand", () => {
    const doc = document.implementation.createHTMLDocument();
    const tree = doc.createElement("ul");
    tree.setAttribute("role", "tree");
    const tracker = trackTreeItems(tree);
    expect(tracker.items()).toEqual([]);
    const item = tree.appendChild(doc.createElement("li"));
    item.setAttribute("role", "treeitem");
    expect(tracker.items()).toEqual([item]);
    expect(item.tabIndex).toBe(0);
    tracker.destroy();
});

test("folder navigation follows live direction and never enters a sibling as a child", () => {
    const { folder, child, file, empty, detach } = mount();
    folder.focus();
    press(folder, "ArrowUp");
    press(folder, "ArrowLeft");
    expect(document.activeElement).toBe(folder);
    press(folder, "ArrowRight");
    press(folder, "ArrowRight");
    expect(document.activeElement).toBe(child);
    press(child, "ArrowLeft");
    expect(document.activeElement).toBe(folder);
    folder.style.direction = "rtl";
    press(folder, "ArrowRight");
    expect(folder.getAttribute("aria-expanded")).toBe("false");
    press(folder, "ArrowLeft");
    expect(folder.getAttribute("aria-expanded")).toBe("true");
    press(folder, "*");
    expect(empty.getAttribute("aria-expanded")).toBe("true");
    folder.after(empty);
    press(folder, "ArrowDown");
    expect(document.activeElement).toBe(child);
    press(child, "ArrowDown");
    expect(document.activeElement).toBe(empty);
    press(empty, "ArrowRight");
    expect(document.activeElement).toBe(empty);
    press(empty, "Home");
    press(folder, "End");
    expect(document.activeElement).toBe(file);
    press(file, "ArrowRight");
    expect(document.activeElement).toBe(file);
    press(file, "ArrowUp");
    expect(document.activeElement).toBe(empty);
    detach();
});

test("typeahead skips hidden text, refines a prefix, cycles and expires at 500 ms", () => {
    vi.useFakeTimers();
    const { folder, file, empty, detach } = mount();
    empty.focus();
    press(empty, "a");
    expect(document.activeElement).toBe(folder);
    vi.advanceTimersByTime(499);
    press(folder, "p");
    expect(document.activeElement).toBe(file);
    vi.advanceTimersByTime(500);
    press(file, "a");
    expect(document.activeElement).toBe(folder);
    press(folder, "A");
    expect(document.activeElement).toBe(file);
    file.blur();
    folder.focus();
    press(folder, "d");
    expect(document.activeElement).toBe(empty);
    detach();
});

test("only unmodified activation keys on a tree item trigger clicks", () => {
    const { file, detach } = mount();
    const editor = file.appendChild(document.createElement("input"));
    const click = vi.fn();
    file.addEventListener("click", click);
    expect(press(editor, "Enter")).toBe(false);
    for (const init of [
        { ctrlKey: true },
        { altKey: true },
        { metaKey: true },
        { isComposing: true },
        { keyCode: 229 },
    ])
        expect(press(file, "Enter", init)).toBe(false);
    file.addEventListener("keydown", (event) => event.preventDefault(), { once: true });
    press(file, "Enter");
    expect(press(file, "Tab")).toBe(false);
    expect(click).not.toHaveBeenCalled();
    expect(press(file, "Enter")).toBe(true);
    expect(press(file, " ")).toBe(true);
    expect(click).toHaveBeenCalledTimes(2);
    detach();
});
