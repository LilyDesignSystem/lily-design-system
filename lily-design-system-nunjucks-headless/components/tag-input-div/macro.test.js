// @vitest-environment jsdom
import { describe, it, expect, vi } from "vitest";
import { render } from "../../test/render.js";
import { initTagInputDiv } from "./tag-input-div.js";

const params = {
    id: "tags",
    name: "tags",
    tags: ["diabetes", "hypertension"],
    label: "Tags",
    removeLabel: (tag) => `Take off ${tag}`,
};

/** The macro's markup in a live document, wired. */
function wired(extra = {}) {
    const { html } = render("tag-input-div", { ...params, ...extra });
    document.body.innerHTML = html;
    const root = document.querySelector(".tag-input-div");
    initTagInputDiv(root);
    return { root, field: root.querySelector(".tag-input-div-field") };
}

const enter = (field, init = {}) => {
    const event = new KeyboardEvent("keydown", {
        key: "Enter",
        bubbles: true,
        cancelable: true,
        ...init,
    });
    field.dispatchEvent(event);
    return event;
};

describe("tag-input-div parse (tasks.md P85-T9)", () => {
    const paste = (field, text) => {
        const event = new Event("paste", { bubbles: true, cancelable: true });
        Object.defineProperty(event, "clipboardData", { value: { getData: () => text } });
        field.dispatchEvent(event);
        return event.defaultPrevented;
    };

    it("Enter adds every tag and keeps the rejected ones", () => {
        const { root, field } = wired();
        const asked = [];
        root.parse = (text) => text.split(",");
        root.addEventListener("tag-input-div-add", (event) => {
            asked.push(event.detail.value);
            if (event.detail.value === "b") event.preventDefault();
        });
        field.value = "a, b ,c";
        enter(field);
        expect(asked).toEqual(["a", "b", "c"]);
        expect(field.value).toBe("b");
    });

    it("a paste of two or more adds them, and a paste of one stays a paste", () => {
        const { root, field } = wired();
        const added = vi.fn();
        root.parse = (text) => text.split(",");
        root.addEventListener("tag-input-div-add", (event) => added(event.detail.value));
        field.value = "draft";
        expect(paste(field, "d")).toBe(false);
        expect(paste(field, "e,f")).toBe(true);
        expect(added.mock.calls).toEqual([["e"], ["f"]]);
        expect(field.value).toBe("draft");
    });
});

describe("tag-input-div", () => {
    it("renders a named group with a list of tags and a text input", () => {
        const { document } = render("tag-input-div", params);
        const root = document.querySelector("div.tag-input-div");
        expect(root.getAttribute("role")).toBe("group");
        expect(root.getAttribute("aria-label")).toBe("Tags");
        const items = document.querySelectorAll("li.tag-input-div-list-item");
        expect(items.length).toBe(2);
        expect(items[0].querySelector(".tag-input-div-list-item-text").textContent.trim()).toBe(
            "diabetes",
        );
        expect(items[0].querySelector("input[type=hidden]").getAttribute("value")).toBe("diabetes");
        expect(document.querySelector("input.tag-input-div-field").getAttribute("aria-label")).toBe(
            "Tags",
        );
    });

    it("names each remove button from removeLabel, and ships no English", () => {
        const { document, html } = render("tag-input-div", params);
        const button = document.querySelector(".tag-input-div-list-item-remove");
        expect(button.getAttribute("aria-label")).toBe("Take off diabetes");
        expect(html).not.toContain("Remove");
    });

    it("has no remove button without removeLabel", () => {
        const { document } = render("tag-input-div", { ...params, removeLabel: undefined });
        expect(document.querySelector(".tag-input-div-list-item-remove")).toBeNull();
    });

    it("contains no <style> or <script> tags", () => {
        const { html } = render("tag-input-div", {});
        expect(html).not.toContain("<style");
        expect(html).not.toContain("<script");
    });

    it("Enter fires tag-input-div-add with the trimmed text and clears the field", () => {
        const { root, field } = wired();
        const added = vi.fn();
        root.addEventListener("tag-input-div-add", (event) => added(event.detail.value));
        field.value = "  asthma  ";
        expect(enter(field).defaultPrevented).toBe(true);
        expect(added).toHaveBeenCalledWith("asthma");
        expect(field.value).toBe("");
    });

    it("Enter on blank text adds nothing and stays a normal Enter", () => {
        const { root, field } = wired();
        const added = vi.fn();
        root.addEventListener("tag-input-div-add", added);
        field.value = "   ";
        expect(enter(field).defaultPrevented).toBe(false);
        expect(added).not.toHaveBeenCalled();
    });

    it("Enter during an IME composition adds nothing", () => {
        const { root, field } = wired();
        const added = vi.fn();
        root.addEventListener("tag-input-div-add", added);
        field.value = "asthma";
        enter(field, { isComposing: true });
        expect(added).not.toHaveBeenCalled();
    });

    it("a remove button takes its tag and hidden input out, and returns focus to the field", () => {
        const { root, field } = wired();
        const removed = vi.fn();
        root.addEventListener("tag-input-div-remove", (event) => removed(event.detail.value));
        root.querySelector(".tag-input-div-list-item-remove").click();
        expect(removed).toHaveBeenCalledWith("diabetes");
        expect(root.querySelectorAll("li").length).toBe(1);
        expect(root.querySelectorAll("input[type=hidden]").length).toBe(1);
        expect(document.activeElement).toBe(field);
    });

    // P96-T16: a controlled tag input whose draft survives a rejection.
    it("a tag-input-div-add listener that calls preventDefault keeps the text", () => {
        const { root, field } = wired();
        const added = vi.fn((event) => event.preventDefault());
        root.addEventListener("tag-input-div-add", added);
        field.value = "too long";
        expect(enter(field).defaultPrevented).toBe(true);
        expect(added).toHaveBeenCalledOnce();
        expect(field.value).toBe("too long");
    });
});

it("ignores unavailable keys and keeps a newer draft written by the add listener", () => {
    const { root, field } = wired();
    const add = vi.fn(() => {
        field.value = "next";
    });
    root.addEventListener("tag-input-div-add", add);
    field.value = "draft";
    expect(enter(field, { keyCode: 229 }).defaultPrevented).toBe(false);
    field.readOnly = true;
    expect(enter(field).defaultPrevented).toBe(false);
    field.readOnly = false;
    field.addEventListener("keydown", (e) => e.preventDefault(), { once: true, capture: true });
    enter(field);
    expect(add).not.toHaveBeenCalled();
    expect(field.value).toBe("draft");
    enter(field);
    expect(add).toHaveBeenCalledOnce();
    expect(field.value).toBe("next");
});
it("a disabled or cancelled removal preserves the submitted tag values", () => {
    const { root } = wired();
    const button = root.querySelector("button");
    const form = document.createElement("form");
    document.body.append(form);
    form.append(root);
    const remove = vi.fn();
    root.addEventListener("tag-input-div-remove", remove);
    const click = () =>
        button.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
    button.disabled = true;
    click();
    button.disabled = false;
    button.addEventListener("click", (event) => event.preventDefault(), { once: true });
    click();
    expect(new FormData(form).getAll("tags[]")).toEqual(params.tags);
    expect(remove).not.toHaveBeenCalled();
    click();
    expect(new FormData(form).getAll("tags[]")).toEqual(["hypertension"]);
    expect(remove).toHaveBeenCalledOnce();
});

it("removing a nested tag respects a focus move made by its consumer", () => {
    const { root } = wired();
    const { html } = render("tag-input-div", { ...params, id: "nested" });
    root.insertAdjacentHTML("beforeend", html);
    const nested = root.querySelector("#nested");
    initTagInputDiv(nested);
    const next = document.body.appendChild(document.createElement("button"));
    const removed = vi.fn(() => next.focus());
    root.addEventListener("tag-input-div-remove", removed);
    const button = nested.querySelector("button");
    button.focus();
    button.click();
    expect(removed).toHaveBeenCalledOnce();
    expect(document.activeElement).toBe(next);
    expect(root.querySelectorAll(":scope > ul > li")).toHaveLength(2);
    expect(nested.querySelectorAll("li")).toHaveLength(1);
});

it("can dispatch a tag in a document without a window", () => {
    const doc = document.implementation.createHTMLDocument();
    doc.body.innerHTML = render("tag-input-div", params).html;
    const root = doc.querySelector(".tag-input-div");
    const field = root.querySelector(".tag-input-div-field");
    const add = vi.fn();
    root.addEventListener("tag-input-div-add", add);
    initTagInputDiv(root);
    field.value = "asthma";
    enter(field);
    expect(add).toHaveBeenCalledOnce();
    expect(field.value).toBe("");
});
