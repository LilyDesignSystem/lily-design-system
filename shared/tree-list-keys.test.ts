// @vitest-environment jsdom
import { afterEach, expect, test, vi } from "vitest";
import { runPattern } from "./pattern-tester";
import { setTreeExpanded, treeBranchKey, treeListItems, treeListKey } from "./tree-list-keys";

afterEach(() => document.body.replaceChildren());

function mount(html = "") {
    const host = document.createElement("div");
    document.body.append(host);
    const shadow = host.attachShadow({ mode: "open" });
    const tree = document.createElement("ol");
    tree.setAttribute("role", "tree");
    tree.setAttribute("aria-label", "Files");
    tree.innerHTML = html;
    shadow.append(tree);
    tree.addEventListener("keydown", (event) => treeListKey(event, tree, setTreeExpanded));
    return { tree, shadow };
}

function press(target: HTMLElement, key: string, init: KeyboardEventInit = {}) {
    const event = new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true, ...init });
    target.dispatchEvent(event);
    return event.defaultPrevented;
}

test("the tree and expansion contracts work inside a shadow root", async () => {
    const { tree } = mount();
    await runPattern("tree", { root: tree, hook: "tree-list" });
    tree.innerHTML =
        '<li role="treeitem" tabindex="0" aria-expanded="true">Parent<ol role="group"><li role="treeitem" tabindex="-1" aria-expanded="false">Branch</li></ol></li>';
    await runPattern("tree-expand", { root: treeListItems(tree)[1], hook: "tree-list-item" });
});

test("a root key uses shadow focus, skips unavailable items and wraps from either end", () => {
    const { tree, shadow } = mount(`
        <li role="treeitem" tabindex="0" aria-expanded="false">First<ol role="group"><li role="treeitem" tabindex="-1">Closed</li></ol></li>
        <li role="treeitem" hidden>Hidden</li>
        <li role="treeitem" aria-disabled="true">Disabled</li>
        <li role="treeitem" disabled>Disabled</li>
        <li inert><span role="treeitem">Inert</span></li>
        <li aria-hidden="true"><span role="treeitem">Hidden</span></li>
        <li role="treeitem" tabindex="-1">Last</li>`);
    const [first, last] = treeListItems(tree);
    expect(treeListItems(tree, true)).toHaveLength(8);
    expect(treeListItems(tree).map((item) => item.firstChild?.textContent)).toEqual([
        "First",
        "Last",
    ]);
    expect(press(tree, "ArrowDown")).toBe(true);
    expect(shadow.activeElement).toBe(first);
    expect(press(tree, "ArrowDown")).toBe(true);
    expect(shadow.activeElement).toBe(last);
    expect(press(tree, "ArrowDown")).toBe(true);
    expect(shadow.activeElement).toBe(first);
    expect(press(tree, "ArrowUp")).toBe(true);
    expect(shadow.activeElement).toBe(last);
    expect(press(tree, "Enter")).toBe(false);
    expect(press(first, "ArrowRight")).toBe(false);
    expect(press(last, "ArrowRight")).toBe(false);
    expect(press(last, "ArrowLeft")).toBe(false);
    tree.replaceChildren();
    expect(press(tree, "Home")).toBe(false);
});

test("first child, parent, text controls and nested trees respect boundaries", () => {
    const { tree, shadow } = mount(`
        <li role="treeitem" tabindex="0" aria-expanded="true">Branch<input>
        <ol role="tree"><li role="treeitem" tabindex="0">Nested</li></ol>
        <ol role="group"><li role="treeitem" aria-disabled="true">Disabled</li>
        <li role="treeitem" tabindex="-1">Child</li></ol></li>`);
    const [branch, child] = treeListItems(tree);
    const nested = tree.querySelector<HTMLElement>('li > ol[role="tree"] > li')!;
    const input = tree.querySelector("input")!;
    for (const target of [input, nested]) {
        target.focus();
        for (const key of ["ArrowLeft", "End", "Enter", " ", "b"])
            expect(press(target, key)).toBe(false);
        expect(shadow.activeElement).toBe(target);
    }
    branch.focus();
    for (const init of [
        { altKey: true },
        { ctrlKey: true },
        { metaKey: true },
        { isComposing: true },
        { keyCode: 229 },
    ]) {
        expect(press(branch, "ArrowRight", init)).toBe(false);
    }
    expect(press(branch, "ArrowRight")).toBe(true);
    expect(shadow.activeElement).toBe(child);
    expect(press(child, "ArrowLeft")).toBe(true);
    expect(shadow.activeElement).toBe(branch);
    child.hidden = true;
    expect(press(branch, "ArrowRight")).toBe(false);
});

test("a controlled standalone branch owns horizontal keys and mirrors direction", () => {
    const branch = document.createElement("li");
    branch.setAttribute("role", "treeitem");
    branch.tabIndex = 0;
    branch.style.direction = "rtl";
    branch.innerHTML = "<input>";
    document.body.append(branch);
    const change = vi.fn();
    branch.addEventListener("keydown", (event) => treeBranchKey(event, branch, false, change));
    for (const init of [
        { altKey: true },
        { ctrlKey: true },
        { metaKey: true },
        { isComposing: true },
        { keyCode: 229 },
    ])
        expect(press(branch, "ArrowLeft", init)).toBe(false);
    expect(press(branch.querySelector("input")!, "ArrowLeft")).toBe(false);
    expect(press(branch, "End")).toBe(false);
    expect(press(branch, "ArrowRight")).toBe(false);
    branch.setAttribute("aria-disabled", "true");
    expect(press(branch, "ArrowLeft")).toBe(false);
    branch.removeAttribute("aria-disabled");
    expect(press(branch, "ArrowLeft")).toBe(true);
    expect(change.mock.calls).toEqual([[true]]);
    const tree = document.createElement("ol");
    tree.setAttribute("role", "tree");
    tree.addEventListener("keydown", (event) => treeListKey(event, tree));
    tree.append(branch);
    document.body.append(tree);
    expect(press(tree, "ArrowLeft")).toBe(false);
});
