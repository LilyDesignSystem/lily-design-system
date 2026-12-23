import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { test, expect, vi } from "vitest";
import Command from "./Command";
import Combobox from "./Combobox";
import Autosuggest from "./Autosuggest";
import Cascader from "./Cascader";
import TreeSelect from "./TreeSelect";
import MentionsInput from "./MentionsInput";
import TextInputWithSearch from "./TextInputWithSearch";

const fruit = [
    { value: "a", label: "Apple" },
    { value: "b", label: "Banana" },
];
const option = (
    <div
        role="option"
        data-value="a"
        aria-selected="false"
    >
        Apple
    </div>
);

test("reordering suggestions keeps the active choice attached to its value", () => {
    const onSelect = vi.fn();
    const view = (items: typeof fruit) => (
        <Autosuggest
            label="Fruit"
            suggestions={items}
            onSelect={onSelect}
        />
    );
    const { rerender } = render(view(fruit));
    const field = screen.getByRole("combobox");
    fireEvent.keyDown(field, { key: "ArrowDown" });
    rerender(view([...fruit].reverse()));
    expect(field.getAttribute("aria-activedescendant")).toBe(
        screen.getByRole("option", { name: "Apple" }).id,
    );
    fireEvent.keyDown(field, { key: "Enter" });
    expect(onSelect).toHaveBeenCalledExactlyOnceWith("a");
});
test("disabled and replaced commands cannot stay active", async () => {
    const view = (disabled: boolean) => (
        <Command label="Actions">
            <div
                role="option"
                aria-disabled={disabled}
            >
                Copy
            </div>
        </Command>
    );
    const { rerender } = render(view(false));
    const field = screen.getByRole("searchbox");
    fireEvent.keyDown(field, { key: "ArrowDown" });
    expect(field.hasAttribute("aria-activedescendant")).toBe(true);
    rerender(view(true));
    await waitFor(() => expect(field.hasAttribute("aria-activedescendant")).toBe(false));
});
test("a replacement command query clears the highlight even with the same visible options", () => {
    const view = (value: string) => (
        <Command
            label="Fruit"
            value={value}
        >
            {option}
        </Command>
    );
    const { rerender } = render(view("a"));
    const field = screen.getByRole("searchbox");
    fireEvent.keyDown(field, { key: "ArrowDown" });
    expect(field.hasAttribute("aria-activedescendant")).toBe(true);
    rerender(view("ap"));
    expect(field.hasAttribute("aria-activedescendant")).toBe(false);
    expect(screen.getByRole("option").getAttribute("aria-selected")).toBe("false");
});
test("the selected combobox code belongs to the external form and resets with its text", async () => {
    render(
        <>
            <form
                id="external"
                aria-label="Order"
            />
            <Combobox
                label="Fruit"
                form="external"
                name="fruit"
                selected="a"
            >
                {option}
            </Combobox>
        </>,
    );
    const form = screen.getByRole("form") as HTMLFormElement;
    const field = screen.getByRole("combobox") as HTMLInputElement;
    expect(new FormData(form).get("fruit")).toBe("a");
    fireEvent.change(field, { target: { value: "Other" } });
    expect(new FormData(form).get("fruit")).toBe("");
    form.reset();
    await waitFor(() => expect(new FormData(form).get("fruit")).toBe("a"));
    expect(field.value).toBe("");
});
for (const [name, Subject] of Object.entries({ Cascader, TreeSelect })) {
    test(name + " honors trigger cancellation before opening the tree", () => {
        const onExpandedChange = vi.fn();
        render(
            <Subject
                label="Place"
                onClick={(event) => event.preventDefault()}
                onExpandedChange={onExpandedChange}
            >
                <ul role="tree">
                    <li role="treeitem">Paris</li>
                </ul>
            </Subject>,
        );
        const trigger = screen.getByRole("combobox");
        fireEvent.click(trigger);
        expect(onExpandedChange).not.toHaveBeenCalled();
        expect(trigger.getAttribute("aria-expanded")).toBe("false");
    });
    test(name + " exposes a collapsed trigger while disabled", () => {
        render(
            <Subject
                label="Place"
                disabled
                expanded
            >
                <ul role="tree">
                    <li role="treeitem">Paris</li>
                </ul>
            </Subject>,
        );
        expect(screen.getByRole("combobox").getAttribute("aria-expanded")).toBe("false");
    });
}
test("disabled mention suggestions are collapsed", () => {
    render(
        <MentionsInput
            label="Message"
            children={null}
            expanded
            disabled
        />,
    );
    expect(screen.getByRole("combobox").getAttribute("aria-expanded")).toBe("false");
});
test("search ignores composition Enter and waits for a valid query", () => {
    const onSearch = vi.fn();
    render(
        <TextInputWithSearch
            label="Site"
            inputLabel="Query"
            searchLabel="Search"
            required
            onSearch={onSearch}
        />,
    );
    const field = screen.getByRole("textbox");
    fireEvent.keyDown(field, { key: "Enter" });
    expect(onSearch).not.toHaveBeenCalled();
    fireEvent.change(field, { target: { value: "library" } });
    fireEvent.keyDown(field, { key: "Enter", keyCode: 229 });
    expect(onSearch).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button"));
    expect(onSearch).toHaveBeenCalledExactlyOnceWith("library");
});
