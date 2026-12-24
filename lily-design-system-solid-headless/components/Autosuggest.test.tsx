import { describe, expect, test, vi } from "vitest";
import { fireEvent, render, screen } from "./test-utils";
import { act } from "./test-act";

import Autosuggest from "./Autosuggest";

const fruit = [
    { value: "apple", label: "Apple" },
    { value: "apricot", label: "Apricot" },
    { value: "avocado", label: "Avocado" },
];

function setup(props: Record<string, unknown> = {}) {
    const result = render(() => (
        <Autosuggest
            label="Fruit"
            suggestions={fruit}
            {...props}
        />
    ));
    const input = screen.getByRole("combobox") as HTMLInputElement;
    const list = result.container.querySelector('[role="listbox"]') as HTMLElement;
    const options = () =>
        Array.from(result.container.querySelectorAll('[role="option"]')) as HTMLElement[];
    return { ...result, input, list, options };
}

describe("Autosuggest", () => {
    test("renders a div root with an input combobox and a hidden listbox", () => {
        const { container, input, list } = setup({ class: "extra" });
        const root = container.querySelector("div.autosuggest") as HTMLElement;
        expect(root.classList.contains("extra")).toBe(true);
        expect(input.getAttribute("aria-label")).toBe("Fruit");
        expect(input.getAttribute("aria-autocomplete")).toBe("list");
        expect(input.getAttribute("aria-expanded")).toBe("false");
        expect(input.getAttribute("aria-controls")).toBe(list.id);
        expect(list.hidden).toBe(true);
    });

    test("typing reports the query and opens the list", () => {
        const onInput = vi.fn();
        const { input, list } = setup({ onInput });
        fireEvent.input(input, { target: { value: "ap" } });
        expect(onInput).toHaveBeenCalledWith("ap");
        expect(input.value).toBe("ap");
        expect(input.getAttribute("aria-expanded")).toBe("true");
        expect(list.hidden).toBe(false);
    });

    test("the list stays closed while there are no suggestions", () => {
        const { input } = setup({ suggestions: [] });
        fireEvent.input(input, { target: { value: "zz" } });
        expect(input.getAttribute("aria-expanded")).toBe("false");
    });

    test("ArrowDown and ArrowUp move the highlight, wrapping, via aria-activedescendant", () => {
        const { input, options } = setup();
        fireEvent.keyDown(input, { key: "ArrowDown" });
        expect(input.getAttribute("aria-expanded")).toBe("true");
        expect(input.getAttribute("aria-activedescendant")).toBe(options()[0].id);
        expect(options()[0].getAttribute("aria-selected")).toBe("true");
        fireEvent.keyDown(input, { key: "ArrowDown" });
        expect(input.getAttribute("aria-activedescendant")).toBe(options()[1].id);
        fireEvent.keyDown(input, { key: "ArrowUp" });
        fireEvent.keyDown(input, { key: "ArrowUp" });
        expect(input.getAttribute("aria-activedescendant")).toBe(options()[2].id);
        fireEvent.keyDown(input, { key: "ArrowDown" });
        expect(input.getAttribute("aria-activedescendant")).toBe(options()[0].id);
    });

    test("Home and End jump to the first and last option", () => {
        const { input, options } = setup();
        fireEvent.keyDown(input, { key: "ArrowDown" });
        fireEvent.keyDown(input, { key: "End" });
        expect(input.getAttribute("aria-activedescendant")).toBe(options()[2].id);
        fireEvent.keyDown(input, { key: "Home" });
        expect(input.getAttribute("aria-activedescendant")).toBe(options()[0].id);
    });

    test("Enter chooses the highlighted option, fills the input and closes", () => {
        const onSelect = vi.fn();
        const { input } = setup({ onSelect });
        fireEvent.keyDown(input, { key: "ArrowDown" });
        fireEvent.keyDown(input, { key: "ArrowDown" });
        fireEvent.keyDown(input, { key: "Enter" });
        expect(onSelect).toHaveBeenCalledWith("apricot");
        expect(input.value).toBe("apricot");
        expect(input.getAttribute("aria-expanded")).toBe("false");
        expect(input.hasAttribute("aria-activedescendant")).toBe(false);
    });

    test("Escape closes without choosing", () => {
        const onSelect = vi.fn();
        const { input } = setup({ onSelect, defaultValue: "ap" });
        fireEvent.keyDown(input, { key: "ArrowDown" });
        fireEvent.keyDown(input, { key: "Escape" });
        expect(input.getAttribute("aria-expanded")).toBe("false");
        expect(onSelect).not.toHaveBeenCalled();
        expect(input.value).toBe("ap");
    });

    test("pressing an option keeps focus in the input (mousedown is cancelled)", () => {
        const { input, options } = setup();
        fireEvent.input(input, { target: { value: "a" } });
        expect(fireEvent.mouseDown(options()[0])).toBe(false);
    });

    test("clicking an option chooses it; blur closes the list", () => {
        const onSelect = vi.fn();
        const { input, options } = setup({ onSelect });
        fireEvent.input(input, { target: { value: "a" } });
        fireEvent.click(options()[2]);
        expect(onSelect).toHaveBeenCalledWith("avocado");
        fireEvent.input(input, { target: { value: "av" } });
        fireEvent.blur(input);
        expect(input.getAttribute("aria-expanded")).toBe("false");
    });

    test("a controlled value shows the prop and reports the choice", () => {
        const onSelect = vi.fn();
        const { input } = setup({ value: "x", onSelect });
        fireEvent.keyDown(input, { key: "ArrowDown" });
        fireEvent.keyDown(input, { key: "Enter" });
        expect(onSelect).toHaveBeenCalledWith("apple");
        expect(input.value).toBe("x");
    });

    test("a form reset restores the starting text when uncontrolled, and is skipped when cancelled", async () => {
        const onInput = vi.fn();
        const { container } = render(() => (
            <form>
                <Autosuggest
                    label="Fruit"
                    suggestions={fruit}
                    defaultValue="init"
                    onInput={onInput}
                />
            </form>
        ));
        const form = container.querySelector("form")!;
        const input = container.querySelector("input")!;
        fireEvent.input(input, { target: { value: "chg" } });
        form.reset();
        await act(() => new Promise((resolve) => setTimeout(resolve, 0)));
        expect(input.value).toBe("init");
        expect(input.getAttribute("aria-expanded")).toBe("false");
        fireEvent.input(input, { target: { value: "chg" } });
        form.addEventListener("reset", (e) => e.preventDefault());
        form.reset();
        await act(() => new Promise((resolve) => setTimeout(resolve, 0)));
        expect(input.value).toBe("chg");
    });
});

test("IME confirmation keeps the highlighted suggestion and the typed text", () => {
    const { input, options } = setup();
    fireEvent.keyDown(input, { key: "ArrowDown" });
    expect(input.getAttribute("aria-activedescendant")).toBe(options()[0].id);
    for (const init of [{ isComposing: true }, { keyCode: 229 }]) {
        for (const key of ["ArrowDown", "Enter", "Escape"])
            fireEvent.keyDown(input, { key, ...init });
        expect(input.getAttribute("aria-expanded")).toBe("true");
        expect(input.getAttribute("aria-activedescendant")).toBe(options()[0].id);
        expect(input.value).toBe("");
    }
});

test.each(["Enter", "ArrowDown", "edit", "click", "cancel"])(
    "reset followed immediately by %s uses the current query and highlight",
    async (action) => {
        const onSelect = vi.fn();
        const { container } = render(() => (
            <form>
                <Autosuggest
                    label="Fruit"
                    suggestions={fruit}
                    defaultValue="a"
                    onSelect={onSelect}
                />
            </form>
        ));
        const input = container.querySelector("input")!;
        const form = input.form!;
        const press = (key: string) => fireEvent.keyDown(input, { key });
        const type = (value: string) => fireEvent.input(input, { target: { value } });
        type("old");
        press("ArrowDown");
        if (action === "cancel") form.addEventListener("reset", (event) => event.preventDefault());
        form.reset();
        if (action === "click") fireEvent.click(container.querySelectorAll('[role="option"]')[1]);
        else if (action === "edit") type("fresh");
        else if (action === "ArrowDown") press("ArrowDown");
        else press("Enter");
        await act(() => new Promise((resolve) => setTimeout(resolve, 0)));
        if (action === "cancel" || action === "click") {
            const choice = action === "cancel" ? "apple" : "apricot";
            expect(onSelect).toHaveBeenCalledExactlyOnceWith(choice);
            expect(input.value).toBe(choice);
            return;
        }
        expect(onSelect).not.toHaveBeenCalled();
        expect(input.value).toBe(action === "edit" ? "fresh" : "a");
        expect(input.getAttribute("aria-expanded")).toBe(String(action !== "Enter"));
        expect(input.getAttribute("aria-activedescendant")).toBe(
            action === "ArrowDown" ? container.querySelector('[role="option"]')!.id : null,
        );
    },
);

test("a reset preserves the controlled query but never commits its discarded highlight", async () => {
    const onSelect = vi.fn();
    const { container } = render(() => (
        <form>
            <Autosuggest
                label="Fruit"
                suggestions={fruit}
                value="東京"
                onSelect={onSelect}
            />
        </form>
    ));
    const input = container.querySelector("input")!;
    fireEvent.keyDown(input, { key: "ArrowDown" });
    input.form!.reset();
    fireEvent.keyDown(input, { key: "Enter" });
    await act(() => new Promise((resolve) => setTimeout(resolve, 0)));
    expect(onSelect).not.toHaveBeenCalled();
    expect(input.value).toBe("東京");
    expect(input.getAttribute("aria-expanded")).toBe("false");
});
