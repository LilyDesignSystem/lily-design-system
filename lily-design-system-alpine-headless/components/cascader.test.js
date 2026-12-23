// cascader.test.js
// Cascader component test (vitest + jsdom + Alpine)
import { describe, it, expect, vi } from "vitest";
import { mount, tick } from "../test/mount.js";

const el = () => document.querySelector("div.cascader");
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

describe("Cascader", () => {
    it("renders the element with its base class", async () => {
        await mount("cascader");
        expect(el()).not.toBeNull();
        expect(el().classList.contains("cascader")).toBe(true);
    });

    const trigger = () => el().querySelector("button");
    const panel = () => el().querySelector("[class$=-panel]");
    const open = async () => {
        trigger().click();
        await tick();
        await tick();
    };
    it("is a combobox popping a tree, closed at first", async () => {
        await mount("cascader");
        const trigger = el().querySelector("button");
        expect(trigger.getAttribute("role")).toBe("combobox");
        expect(trigger.getAttribute("aria-haspopup")).toBe("tree");
        expect(trigger.getAttribute("aria-expanded")).toBe("false");
        expect(trigger.getAttribute("aria-controls")).toBe(panel().id);
        expect(panel().hidden).toBe(true);
    });
    it("the trigger opens the panel and moves focus into the tree; Escape returns it", async () => {
        await mount("cascader");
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
        await mount("cascader");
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
        await mount("cascader");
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
        await mount("cascader");
        await press(trigger(), "ArrowDown");
        await tick();
        expect(panel().hidden).toBe(false);
        document.body.click();
        await tick();
        expect(panel().hidden).toBe(true);
    });
    it("choosing a leaf selects it, announces the path and closes", async () => {
        await mount("cascader");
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
    it("opening a branch closes its siblings (one list per level)", async () => {
        await mount("cascader");
        await open();
        item("one").click();
        await tick();
        item("three").click();
        await tick();
        expect(item("three").getAttribute("aria-expanded")).toBe("true");
        expect(item("one").getAttribute("aria-expanded")).toBe("false");
    });
});
