// @vitest-environment jsdom
// The macro's hidden input with combobox.js: the chosen option's value goes with the form (tasks.md P96-T45).
import { afterEach, expect, test } from "vitest";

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
