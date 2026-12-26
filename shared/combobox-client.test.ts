// @vitest-environment jsdom
import { afterEach, expect, test, vi } from "vitest";
import { attachDotNet, autoInit, initCombobox } from "./combobox-client.js";

const tick = () => new Promise((resolve) => setTimeout(resolve, 0));

function mount() {
    document.body.innerHTML = `<form id="f"><div class="combobox">
    <input role="combobox" aria-controls="list" value="Start">
    <div role="listbox" id="list" hidden><div role="option" data-value="two">Second<input type="hidden" value="ignore"></div></div>
    <input type="hidden" name="choice" value="one"></div></form><form id="g"></form>`;
    const root = document.querySelector<HTMLElement>(".combobox")!;
    const input = root.querySelector("input")!;
    const list = document.getElementById("list")!;
    const option = list.firstElementChild as HTMLElement;
    const field = root.querySelector<HTMLInputElement>("[name=choice]")!;
    const key = (key: string) =>
        input.dispatchEvent(new KeyboardEvent("keydown", { key, cancelable: true }));
    return { root, input, list, option, field, key, form: document.forms[0] };
}

afterEach(() => {
    document.body.replaceChildren();
});

test("rescans preserve the initial choice, follow a replacement form and leave nested controls alone", async () => {
    const { root, input, list, field, form, key } = mount();
    const [first] = autoInit();
    expect(initCombobox(root)).toBe(first);
    const selections: string[] = [];
    root.addEventListener("combobox-select", (event) =>
        selections.push((event as CustomEvent).detail.value),
    );
    key("ArrowDown");
    first.clear();
    expect(input.hasAttribute("aria-activedescendant")).toBe(true);
    key("Enter");
    expect(selections).toEqual(["two"]);
    expect(list.hidden).toBe(true);
    expect(new FormData(form).get("choice")).toBe("two");
    expect(list.querySelector("input")!.value).toBe("ignore");
    first.clear();
    field.setAttribute("form", "g");
    const next = initCombobox(root);
    expect(next).not.toBe(first);
    first.sync(true);
    first.dispose();
    expect(input.getAttribute("aria-expanded")).toBe("false");
    form.reset();
    await tick();
    expect(field.value).toBe("two");
    document.forms[1].reset();
    await tick();
    expect([input.value, field.value]).toEqual(["Start", "one"]);
    next.sync(true);
    input.dispatchEvent(new Event("input"));
    expect(field.value).toBe("");
    next.dispose();
    input.remove();
    expect(autoInit()).toEqual([]);
});

test("a detached list with no hidden field can be reattached and disposed", async () => {
    const { root, input, list, option, field, form, key } = mount();
    field.remove();
    document.body.append(list);
    const handle = initCombobox(root, "search");
    const close = vi.fn();
    root.addEventListener("search-close", close);
    input.dispatchEvent(new Event("input"));
    expect(list.hidden).toBe(false);
    option.click();
    expect(input.value).toBe("two");
    expect(close).toHaveBeenCalledOnce();
    key("ArrowDown");
    form.reset();
    await tick();
    expect(input.value).toBe("Start");
    expect(list.hidden).toBe(true);
    list.remove();
    expect(initCombobox(root)).toBeNull();
    expect(key("ArrowDown")).toBe(true);
    handle.dispose();
});

test("Blazor receives a selection immediately and a reset only when accepted", async () => {
    const { input, list, key, form } = mount();
    const invokeMethodAsync = vi.fn();
    const handle = attachDotNet(input, list, { invokeMethodAsync }, "Reset");
    key("ArrowDown");
    expect(list.hidden).toBe(false);
    key("Enter");
    expect(invokeMethodAsync.mock.calls).toEqual([
        ["OnComboboxOpen", true],
        ["OnComboboxChoose", "two"],
        ["OnComboboxOpen", false],
    ]);
    key("ArrowDown");
    form.addEventListener("reset", (event) => event.preventDefault(), { once: true });
    form.reset();
    await tick();
    expect(list.hidden).toBe(false);
    form.reset();
    await tick();
    expect(input.value).toBe("Reset");
    expect(list.hidden).toBe(true);
    expect(invokeMethodAsync).toHaveBeenLastCalledWith("OnFormReset");
    handle.dispose();
    invokeMethodAsync.mockClear();
    form.reset();
    await tick();
    expect(invokeMethodAsync).not.toHaveBeenCalled();
});

test("popover controls tolerate closing a list the browser has already dismissed", () => {
    const { input, list, key } = mount();
    list.setAttribute("popover", "manual");
    list.showPopover = vi.fn();
    list.hidePopover = vi.fn(() => {
        throw new DOMException("Already closed");
    });
    const handle = attachDotNet(input, list, { invokeMethodAsync: vi.fn() });
    key("ArrowDown");
    key("Escape");
    expect(list.showPopover).toHaveBeenCalledOnce();
    expect(list.hidePopover).toHaveBeenCalledOnce();
    expect(input.getAttribute("aria-expanded")).toBe("false");
    handle.dispose();
});
