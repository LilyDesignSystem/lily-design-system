// @vitest-environment jsdom
// The macro's hidden input with combobox.js: the chosen option's value goes with the form (tasks.md P96-T45).
import { afterEach, expect, test, vi } from "vitest";

import { render } from "../../test/render.js";
import { initCombobox } from "./combobox.js";

const tick = () => new Promise((resolve) => setTimeout(resolve, 0));

afterEach(() => {
    document.body.innerHTML = "";
});

function mount(params) {
    const markup = render(
        "combobox",
        { id: "medicine", label: "Medicine", name: "medicine", ...params },
        '<li role="option" data-value="amoxicillin">Amoxicillin</li>',
    ).document.body.innerHTML;
    document.body.innerHTML = `<form id="f">${markup}</form>`;
    const form = document.getElementById("f");
    const input = form.querySelector('[role="combobox"]');
    const key = (k) =>
        input.dispatchEvent(
            new KeyboardEvent("keydown", { key: k, bubbles: true, cancelable: true }),
        );
    const type = (words) => {
        input.value = words;
        input.dispatchEvent(new Event("input", { bubbles: true }));
    };
    return { form, input, key, type, handle: initCombobox(form.querySelector(".combobox")) };
}

test("sends the chosen option's value, never the typed words; typing clears it; a reset restores it", async () => {
    const { form, input, key, type, handle } = mount();
    expect(input.hasAttribute("name")).toBe(false);
    expect([...new FormData(form).entries()]).toEqual([["medicine", ""]]);
    key("ArrowDown");
    key("Enter");
    expect(new FormData(form).get("medicine")).toBe("amoxicillin");
    type("amox");
    expect(new FormData(form).get("medicine")).toBe("");
    key("ArrowDown");
    key("Enter");
    form.reset();
    await tick();
    expect(new FormData(form).get("medicine")).toBe("");
    handle.dispose();
    key("ArrowDown");
    key("Enter");
    expect(new FormData(form).get("medicine")).toBe("");
});

test("a selection given first is sent, and is what a reset returns to; a cancelled reset keeps the choice", async () => {
    const { form, type, handle } = mount({
        value: "Amoxicillin",
        selected: "amoxicillin",
        form: "f",
    });
    expect(new FormData(form).get("medicine")).toBe("amoxicillin");
    type("x");
    form.reset();
    await tick();
    expect(new FormData(form).get("medicine")).toBe("amoxicillin");
    type("y");
    form.addEventListener("reset", (event) => event.preventDefault(), { once: true });
    form.reset();
    await tick();
    expect(new FormData(form).get("medicine")).toBe("");
    handle.dispose();
});

test("without a name there is no hidden input, and the keys still work", () => {
    document.body.innerHTML = render(
        "combobox",
        { id: "c", label: "C" },
        '<li role="option">A</li>',
    ).document.body.innerHTML;
    const handle = initCombobox(document.querySelector(".combobox"));
    expect(document.querySelector('input[type="hidden"]')).toBeNull();
    const input = document.querySelector('[role="combobox"]');
    input.value = "a";
    input.dispatchEvent(new Event("input", { bubbles: true }));
    handle.dispose();
});

test("typing or choosing after reset takes priority over the deferred restore", async () => {
    const { form, input, key, type, handle } = mount();
    form.reset();
    type("new text");
    await tick();
    expect(input.value).toBe("new text");
    form.reset();
    key("ArrowDown");
    key("Enter");
    await tick();
    expect(new FormData(form).get("medicine")).toBe("amoxicillin");
    form.reset();
    await tick();
    expect(new FormData(form).get("medicine")).toBe("");
    handle.dispose();
});

test("closed comboboxes release the reset listener when no selection needs restoring", async () => {
    const added = vi.spyOn(document, "addEventListener");
    const removed = vi.spyOn(document, "removeEventListener");
    const resets = (spy) => spy.mock.calls.filter(([type]) => type === "reset").map(([, fn]) => fn);
    const { form, key, handle } = mount();
    try {
        expect(resets(added)).toEqual([]);
        key("ArrowDown");
        expect(resets(added)).toHaveLength(1);
        key("Escape");
        expect(resets(removed)).toEqual(resets(added));
        key("ArrowDown");
        key("Enter");
        form.reset();
        await tick();
        expect(new FormData(form).get("medicine")).toBe("");
        expect(resets(removed)).toEqual(resets(added));
    } finally {
        handle.dispose();
        added.mockRestore();
        removed.mockRestore();
    }
});

test("a choice follows a reassigned field and survives a reset of the old owner", async () => {
    const { form, input, key, handle } = mount();
    const other = document.createElement("form");
    other.id = "other";
    document.body.append(other);
    key("ArrowDown");
    key("Enter");
    for (const field of form.querySelectorAll("input")) field.setAttribute("form", other.id);
    form.reset();
    await tick();
    expect(new FormData(other).get("medicine")).toBe("amoxicillin");
    expect(input.value).toBe("amoxicillin");
    other.reset();
    await tick();
    expect(new FormData(other).get("medicine")).toBe("");
    expect(input.value).toBe("");
    handle.dispose();
});

test("an unnamed open list still closes on reset, including after a rescan", async () => {
    const { form, input, key, handle } = mount({ name: undefined });
    expect(initCombobox(form.querySelector(".combobox"))).toBe(handle);
    key("ArrowDown");
    expect(input.getAttribute("aria-expanded")).toBe("true");
    form.reset();
    await tick();
    expect(input.getAttribute("aria-expanded")).toBe("false");
    expect(input.hasAttribute("aria-activedescendant")).toBe(false);
    handle.dispose();
});

test("disposing in a selection handler cannot restart reset tracking when the popup closes", async () => {
    const { form, input, key, handle } = mount();
    form.addEventListener("combobox-select", () => handle.dispose(), { once: true });
    key("ArrowDown");
    key("Enter");
    handle.sync(true);
    expect(input.getAttribute("aria-expanded")).toBe("false");
    form.reset();
    await tick();
    expect(new FormData(form).get("medicine")).toBe("amoxicillin");
});

test("Enter does not choose a highlight from before reset, even before the timer", async () => {
    const { form, input, handle, key } = mount({ value: "初期", selected: "initial" });
    const choose = vi.fn();
    form.addEventListener("combobox-select", choose);
    key("ArrowDown");
    form.reset();
    expect(key("Enter")).toBe(true);
    await tick();
    expect(choose).not.toHaveBeenCalled();
    expect(input.value).toBe("初期");
    expect(new FormData(form).get("medicine")).toBe("initial");
    expect(input.hasAttribute("aria-activedescendant")).toBe(false);
    handle.dispose();
});

test("a new arrow starts at the first option after reset and survives the timer", async () => {
    const { form, input, handle, key, type } = mount({ value: "初期", selected: "initial" });
    const list = form.querySelector('[role="listbox"]');
    list.insertAdjacentHTML("beforeend", '<li role="option">Second</li>');
    type("draft");
    key("ArrowDown");
    form.reset();
    key("ArrowDown");
    await tick();
    expect(input.value).toBe("初期");
    expect(new FormData(form).get("medicine")).toBe("initial");
    expect(input.getAttribute("aria-expanded")).toBe("true");
    expect(input.getAttribute("aria-activedescendant")).toBe(list.firstElementChild.id);
    form.addEventListener("reset", (event) => event.preventDefault(), { once: true });
    form.reset();
    key("Enter");
    await tick();
    expect(new FormData(form).get("medicine")).toBe("amoxicillin");
    handle.dispose();
});

test("projected hidden fields in options are never used for selection", async () => {
    const { form, key, handle } = mount({ name: undefined });
    handle.dispose();
    form.querySelector('[role="option"]').insertAdjacentHTML(
        "beforeend",
        '<input type="hidden" name="token" value="keep">',
    );
    const next = initCombobox(form.querySelector(".combobox"));
    key("ArrowDown");
    key("Enter");
    expect(new FormData(form).get("token")).toBe("keep");
    form.reset();
    await tick();
    next.dispose();
});

test("selection fields can be wrapped outside the list", () => {
    const { form, key, handle } = mount();
    handle.dispose();
    const field = form.querySelector('input[type="hidden"]');
    const wrapper = document.createElement("span");
    field.replaceWith(wrapper);
    wrapper.append(field);
    const next = initCombobox(form.querySelector(".combobox"));
    key("ArrowDown");
    key("Enter");
    expect(new FormData(form).get("medicine")).toBe("amoxicillin");
    next.dispose();
});
