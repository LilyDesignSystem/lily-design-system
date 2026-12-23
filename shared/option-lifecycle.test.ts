// @vitest-environment jsdom
import { expect, test, vi } from "vitest";
import { attachCommand, syncCommand } from "./command-keys";
import { attachCombobox } from "./combobox-keys";

function mount() {
    const input = document.createElement("input");
    const list = document.createElement("div");
    list.id = "choices";
    list.innerHTML =
        '<div role="option">One</div><div id="choices-option-0" role="option">Two</div>';
    const first = list.firstElementChild!;
    const press = (key: string) =>
        !input.dispatchEvent(new KeyboardEvent("keydown", { key, cancelable: true }));
    return { input, list, first, press };
}

test("a generated id never redirects Enter to another option with the same id", () => {
    const { input, list, first, press } = mount();
    const stop = attachCommand(input, list);
    const choose = vi.fn();
    list.lastElementChild!.addEventListener("click", choose);
    press("ArrowDown");
    expect(first.id).not.toBe(list.lastElementChild!.id);
    press("ArrowDown");
    press("Enter");
    expect(choose).toHaveBeenCalledOnce();
    stop();
});

test("a stale external id does not consume Enter or activate an unrelated command", () => {
    const { input, list, press } = mount();
    const stop = attachCommand(input, list);
    input.setAttribute("aria-activedescendant", "missing");
    expect(press("Enter")).toBe(false);
    stop();
});

for (const kind of ["command", "combobox"]) {
    test(kind + " releases a detached option when the results are replaced", async () => {
        const { input, list, first, press } = mount();
        const stop =
            kind === "command"
                ? attachCommand(input, list)
                : attachCombobox(input, list, {
                      open: () => true,
                      setOpen: vi.fn(),
                      choose: vi.fn(),
                  });
        press("ArrowDown");
        expect(input.getAttribute("aria-activedescendant")).toBe(first.id);
        first.remove();
        await Promise.resolve();
        expect(input.hasAttribute("aria-activedescendant")).toBe(false);
        expect(first.getAttribute("aria-selected")).toBe("false");
        expect(first.hasAttribute("data-active")).toBe(false);
        stop();
    });

    test(kind + " disposes its highlight even if a render removed the active id first", () => {
        const { input, list, first, press } = mount();
        const stop =
            kind === "command"
                ? attachCommand(input, list)
                : attachCombobox(input, list, {
                      open: () => true,
                      setOpen: vi.fn(),
                      choose: vi.fn(),
                  });
        press("ArrowDown");
        expect(first.hasAttribute("data-active")).toBe(true);
        input.removeAttribute("aria-activedescendant");
        stop();
        expect(first.hasAttribute("data-active")).toBe(false);
        expect(first.getAttribute("aria-selected")).toBe("false");
    });
}

test("typing keys and navigation in an empty open combobox leave text editing available", () => {
    const { input, list, press } = mount();
    list.replaceChildren();
    const stop = attachCombobox(input, list, {
        open: () => true,
        setOpen: vi.fn(),
        choose: vi.fn(),
    });
    for (const key of ["x", "Home", "End"]) expect(press(key)).toBe(false);
    stop();
});

test("repurposing a command as a heading clears its keyboard selection", async () => {
    const { input, list, first, press } = mount();
    const stop = attachCommand(input, list);
    press("ArrowDown");
    first.setAttribute("role", "heading");
    await Promise.resolve();
    expect(input.hasAttribute("aria-activedescendant")).toBe(false);
    expect(first.hasAttribute("data-active")).toBe(false);
    expect(first.hasAttribute("aria-selected")).toBe(false);
    stop();
});

test("a synchronous command render clears a previous value before any further input", () => {
    const { input, list, first, press } = mount();
    const stop = attachCommand(input, list);
    press("ArrowDown");
    first.textContent = "Updated";
    syncCommand(input, list);
    expect(first.hasAttribute("data-active")).toBe(false);
    expect(input.hasAttribute("aria-activedescendant")).toBe(false);
    stop();
});
