// tree-select.test.js
// TreeSelect component test (vitest + jsdom + Alpine)
import { describe, it, expect, vi } from "vitest";
import { mount, tick } from "../test/mount.js";

const el = () => document.querySelector("div.tree-select");
import { snippet } from "../test/mount.js";
const press = async (target, key, init = {}) => {
    target.dispatchEvent(
        new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true, ...init }),
    );
    await tick();
};
const item = (id) => document.querySelector('[data-item="' + id + '"]');
const items = () => [...document.querySelectorAll('[role="treeitem"]')];
const name = (id, text) => item(id).prepend(text);
const nameAll = () =>
    Object.entries({
        one: "Fruit",
        "one-a": "Apple",
        "one-b": "Berry",
        two: "Tea",
        three: "Veg",
        "three-a": "Kale",
    }).forEach(([id, t]) => name(id, t));

describe("TreeSelect", () => {
    it("renders the element with its base class", async () => {
        await mount("tree-select");
        expect(el()).not.toBeNull();
        expect(el().classList.contains("tree-select")).toBe(true);
    });

    const mountTree = async () => {
        await mount("tree-select");
        el().querySelector("button").click();
        await tick();
        await tick();
    };
    it("is a tree of treeitems with one tab stop and closed branches", async () => {
        await mount("tree-select");
        expect(document.querySelector("[role=tree]")).not.toBeNull();
        expect(items().map((i) => i.getAttribute("role"))).toEqual(Array(6).fill("treeitem"));
        expect(items().map((i) => i.getAttribute("tabindex"))).toEqual([
            "0",
            "-1",
            "-1",
            "-1",
            "-1",
            "-1",
        ]);
        expect(item("one").getAttribute("aria-expanded")).toBe("false");
        expect(item("two").hasAttribute("aria-expanded")).toBe(false);
        expect(item("one").querySelector("[role=group]").hidden).toBe(true);
    });
    it("leaves composing keys, nested trees and text editors alone", async () => {
        await mountTree();
        item("one").focus();
        await press(item("one"), "ArrowRight", { isComposing: true });
        await press(item("one"), "ArrowDown", { keyCode: 229 });
        expect(item("one").getAttribute("aria-expanded")).toBe("false");
        expect(document.activeElement).toBe(item("one"));
        item("one").insertAdjacentHTML(
            "beforeend",
            '<input><ol role="tree"><li role="treeitem" tabindex="0">Inner</li></ol>',
        );
        for (const target of item("one").querySelectorAll('input, :scope > [role="tree"] li')) {
            target.focus();
            await press(target, "End");
            await press(target, "ArrowDown");
            expect(document.activeElement).toBe(target);
        }
    });
    it("enters the first available child and cycles supplementary initials", async () => {
        await mountTree();
        item("one").focus();
        await press(item("one"), "ArrowRight");
        item("one-a").setAttribute("aria-disabled", "true");
        await press(item("one"), "ArrowRight");
        expect(document.activeElement).toBe(item("one-b"));
        name("two", "𠮷野");
        name("three", "𠮷田");
        await press(item("one-b"), "𠮷");
        expect(document.activeElement).toBe(item("two"));
        await press(item("two"), "𠮷");
        expect(document.activeElement).toBe(item("three"));
    });
    it("ArrowRight opens a branch then enters it; ArrowLeft closes or goes to the parent", async () => {
        await mountTree();
        item("one").focus();
        await press(item("one"), "ArrowRight");
        expect(item("one").getAttribute("aria-expanded")).toBe("true");
        expect(item("one").querySelector("[role=group]").hidden).toBe(false);
        await press(item("one"), "ArrowRight");
        expect(document.activeElement).toBe(item("one-a"));
        await press(item("one-a"), "ArrowLeft");
        expect(document.activeElement).toBe(item("one"));
        await press(item("one"), "ArrowLeft");
        expect(item("one").getAttribute("aria-expanded")).toBe("false");
    });
    it("ArrowDown and ArrowUp skip the children of a closed branch", async () => {
        await mountTree();
        item("one").focus();
        await press(item("one"), "ArrowDown");
        expect(document.activeElement).toBe(item("two"));
        await press(item("two"), "ArrowUp");
        expect(document.activeElement).toBe(item("one"));
        expect(item("one").getAttribute("tabindex")).toBe("0");
        expect(item("two").getAttribute("tabindex")).toBe("-1");
    });
    it("the arrows stop at the ends; Home and End jump", async () => {
        await mountTree();
        item("one").focus();
        await press(item("one"), "ArrowUp");
        expect(document.activeElement).toBe(item("one"));
        await press(document.activeElement, "End");
        expect(document.activeElement).toBe(item("three"));
        await press(item("three"), "ArrowDown");
        expect(document.activeElement).toBe(item("three"));
        await press(document.activeElement, "End");
        await press(item("three"), "Home");
        expect(document.activeElement).toBe(item("one"));
    });
    it("* opens every closed branch at the focused level", async () => {
        await mountTree();
        item("one").focus();
        await press(item("one"), "*");
        expect(item("one").getAttribute("aria-expanded")).toBe("true");
        expect(item("three").getAttribute("aria-expanded")).toBe("true");
    });
    it("typing jumps to the next visible item starting with the character", async () => {
        await mountTree();
        nameAll();
        item("one").focus();
        await press(item("one"), "t");
        expect(document.activeElement).toBe(item("two"));
    });
    it("Enter on a leaf selects it and announces its path; a click on a child does not toggle its parent", async () => {
        await mount("tree-select");
        const seen = vi.fn();
        document.body.addEventListener("lily:select", (e) => seen(e.detail));
        item("one").click();
        await tick();
        item("one-a").click();
        await tick();
        expect(item("one").getAttribute("aria-expanded")).toBe("true");
        expect(item("one-a").getAttribute("aria-selected")).toBe("true");
        expect(seen).toHaveBeenLastCalledWith(
            expect.objectContaining({ selected: ["one-a"], path: ["one", "one-a"] }),
        );
        item("two").focus();
        await press(item("two"), "Enter");
        expect(item("two").getAttribute("aria-selected")).toBe("true");
    });
    const trigger = () => el().querySelector("button");
    const panel = () => el().querySelector("[class$=-panel]");
    const open = async () => {
        trigger().click();
        await tick();
        await tick();
    };
    it("is a combobox popping a tree, closed at first", async () => {
        await mount("tree-select");
        const trigger = el().querySelector("button");
        expect(trigger.getAttribute("role")).toBe("combobox");
        expect(trigger.getAttribute("aria-haspopup")).toBe("tree");
        expect(trigger.getAttribute("aria-expanded")).toBe("false");
        expect(trigger.getAttribute("aria-controls")).toBe(panel().id);
        expect(panel().hidden).toBe(true);
    });
    it("the trigger opens the panel and moves focus into the tree; Escape returns it", async () => {
        await mount("tree-select");
        trigger().focus();
        await open();
        expect(el().querySelector("button").getAttribute("aria-expanded")).toBe("true");
        expect(panel().hidden).toBe(false);
        expect(document.activeElement).toBe(item("one"));
        await press(document.activeElement, "Escape");
        expect(el().querySelector("button").getAttribute("aria-expanded")).toBe("false");
        expect(panel().hidden).toBe(true);
        expect(document.activeElement).toBe(trigger());
    });
    it("respects cancellation and composition on the trigger and Escape", async () => {
        await mount("tree-select");
        trigger().focus();
        for (const init of [
            { isComposing: true },
            { keyCode: 229 },
            { altKey: true },
            { ctrlKey: true },
            { metaKey: true },
        ]) {
            const event = new KeyboardEvent("keydown", {
                key: "ArrowDown",
                bubbles: true,
                cancelable: true,
                ...init,
            });
            expect(trigger().dispatchEvent(event)).toBe(true);
            await tick();
            expect(panel().hidden).toBe(true);
        }
        trigger().addEventListener("keydown", (event) => event.preventDefault(), {
            capture: true,
            once: true,
        });
        await press(trigger(), "ArrowDown");
        expect(panel().hidden).toBe(true);
        await open();
        await press(item("one"), "Escape", { keyCode: 229 });
        await press(item("one"), "Escape", { isComposing: true });
        item("one").addEventListener("keydown", (event) => event.preventDefault(), { once: true });
        await press(item("one"), "Escape");
        expect(panel().hidden).toBe(false);
        expect(document.activeElement).toBe(item("one"));
    });
    it("reopening with a collapsed selection focuses an available item", async () => {
        await mount("tree-select");
        await open();
        item("one").click();
        await tick();
        item("one-a").click();
        await tick();
        await open();
        expect(document.activeElement).toBe(item("one-a"));
        await press(item("one-a"), "ArrowLeft");
        await press(item("one"), "ArrowLeft");
        await press(item("one"), "Escape");
        await open();
        expect(document.activeElement).toBe(item("one"));
        expect(item("one").tabIndex).toBe(0);
    });
    it("ArrowDown on the trigger opens it; an outside click closes it", async () => {
        await mount("tree-select");
        await press(trigger(), "ArrowDown");
        await tick();
        expect(panel().hidden).toBe(false);
        document.body.click();
        await tick();
        expect(panel().hidden).toBe(true);
    });
    it("choosing a leaf selects it, announces the path and closes", async () => {
        await mount("tree-select");
        const seen = vi.fn();
        el().addEventListener("lily:select", (e) => seen(e.detail));
        await open();
        item("one").click();
        await tick();
        item("one-b").click();
        await tick();
        expect(item("one-b").getAttribute("aria-selected")).toBe("true");
        expect(seen).toHaveBeenCalledWith({ selected: ["one-b"], path: ["one", "one-b"] });
        expect(panel().hidden).toBe(true);
        expect(document.activeElement).toBe(trigger());
    });
    it("multiple mode keeps the panel open and selects several", async () => {
        await mount(
            "tree-select",
            snippet("tree-select").replace("lilyTreeSelect()", "lilyTreeSelect(true)"),
        );
        expect(document.querySelector("[role=tree]").getAttribute("aria-multiselectable")).toBe(
            "true",
        );
        expect(el().hasAttribute("aria-multiselectable")).toBe(false);
        await open();
        item("two").click();
        await tick();
        item("three").click();
        await tick();
        item("three-a").click();
        await tick();
        expect(panel().hidden).toBe(false);
        expect(["two", "three-a"].map((id) => item(id).getAttribute("aria-selected"))).toEqual([
            "true",
            "true",
        ]);
    });
});
