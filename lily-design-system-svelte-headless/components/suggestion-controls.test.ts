import { render, fireEvent } from "@testing-library/svelte";
import { createRawSnippet } from "svelte";
import { expect, test, vi } from "vitest";
import Autosuggest from "./Autosuggest/Autosuggest.svelte";
import Combobox from "./Combobox/Combobox.svelte";
import Command from "./Command/Command.svelte";
import Cascader from "./Cascader/Cascader.svelte";
import MentionsInput from "./MentionsInput/MentionsInput.svelte";
import TextInputWithSearch from "./TextInputWithSearch/TextInputWithSearch.svelte";
import SelectWithExtras from "./SelectWithExtras/SelectWithExtras.svelte";
import MultiSelectWithExtras from "./MultiSelectWithExtras/MultiSelectWithExtras.svelte";
const suggestions = [
    { label: "Apple", value: "a" },
    { label: "Apricot", value: "b" },
];
const option = createRawSnippet(() => ({
    render: () => '<button type="button" role="option" aria-selected="false">Apple</button>',
}));
const choices = createRawSnippet(() => ({
    render: () =>
        '<optgroup label="Fruit"><option value="a">Apple</option><option value="b">Apricot</option></optgroup>',
}));
const afterReset = () => new Promise<void>((resolve) => setTimeout(resolve, 0));

test("reordered suggestions keep the same active value and Enter selects it", async () => {
    const onSelect = vi.fn();
    const { getByRole, rerender } = render(Autosuggest, {
        props: { label: "Fruit", suggestions, onSelect },
    });
    const field = getByRole("combobox");
    await fireEvent.keyDown(field, { key: "ArrowDown" });
    await rerender({ suggestions: [...suggestions].reverse() });
    expect(field.getAttribute("aria-activedescendant")).toBe(
        getByRole("option", { name: "Apple" }).id,
    );
    await fireEvent.keyDown(field, { key: "Enter" });
    expect(onSelect).toHaveBeenCalledExactlyOnceWith("a");
});

test("reset withdraws a pending query before late suggestions arrive", async () => {
    const form = document.body.appendChild(document.createElement("form"));
    try {
        const { getByRole, rerender } = render(Autosuggest, {
            target: form,
            props: { label: "Fruit", suggestions: [], value: "Start" },
        });
        const field = getByRole("combobox") as HTMLInputElement;
        await fireEvent.input(field, { target: { value: "ap" } });
        form.reset();
        await afterReset();
        await rerender({ suggestions });
        expect(field.value).toBe("Start");
        expect(field.getAttribute("aria-expanded")).toBe("false");
    } finally {
        form.remove();
    }
});

test("the combobox combines component and caller descriptions without duplicating the hint", () => {
    const { getByRole } = render(Combobox, {
        props: {
            label: "Fruit",
            children: option,
            describedBy: "hint help",
            "aria-describedby": "help error",
            invalid: true,
            "aria-invalid": false,
        },
    });
    const field = getByRole("combobox");
    expect(field.getAttribute("aria-describedby")).toBe("hint help error");
    expect(field.getAttribute("aria-invalid")).toBe("true");
});

test("programmatic filtering clears the command highlight and its selected state", async () => {
    const { getByRole, rerender } = render(Command, {
        props: { label: "Commands", children: option },
    });
    const field = getByRole("searchbox");
    const item = getByRole("option");
    await fireEvent.keyDown(field, { key: "ArrowDown" });
    expect(item.getAttribute("aria-selected")).toBe("true");
    await rerender({ value: "Apricot" });
    expect(field.hasAttribute("aria-activedescendant")).toBe(false);
    expect(item.getAttribute("aria-selected")).toBe("false");
});

test("the caller can veto opening the cascader before the native listener runs", async () => {
    const onclick = vi.fn((event: MouseEvent) => event.preventDefault());
    const { getByRole } = render(Cascader, { props: { label: "Location", onclick } });
    const trigger = getByRole("combobox");
    await fireEvent.click(trigger);
    expect(onclick).toHaveBeenCalledOnce();
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
});

test("disabling a cascader closes it until a new request", async () => {
    const { getByRole, rerender } = render(Cascader, {
        props: {
            label: "Location",
            children: createRawSnippet(() => ({
                render: () => '<ul role="tree"><li role="treeitem" tabindex="-1">Paris</li></ul>',
            })),
        },
    });
    const trigger = getByRole("combobox");
    await fireEvent.click(trigger);
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
    await rerender({ disabled: true });
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    await rerender({ disabled: false });
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
});

test.each([{ value: "New message" }, { triggerChar: "#" }])(
    "mentions dismiss a stale query after a parent change %o",
    async (change) => {
        const onQuery = vi.fn();
        const { getByRole, rerender } = render(MentionsInput, {
            props: { label: "Message", onQuery },
        });
        const field = getByRole("combobox");
        await fireEvent.input(field, { target: { value: "@jo" } });
        expect(onQuery).toHaveBeenCalledWith("jo");
        expect(field.getAttribute("aria-expanded")).toBe("true");
        await rerender(change);
        expect(field.getAttribute("aria-expanded")).toBe("false");
    },
);

test.each([{ isComposing: true }, { keyCode: 229 }])(
    "search leaves composition Enter to the input method %o",
    async (init) => {
        const onsearch = vi.fn();
        const { getByRole } = render(TextInputWithSearch, {
            props: { label: "Site", inputLabel: "Query", searchLabel: "Search", onsearch },
        });
        const field = getByRole("textbox");
        expect(await fireEvent.keyDown(field, { key: "Enter", ...init })).toBe(true);
        expect(onsearch).not.toHaveBeenCalled();
    },
);

test("search checks the required field for both Enter and button activation", async () => {
    const onsearch = vi.fn();
    const { getByRole } = render(TextInputWithSearch, {
        props: {
            label: "Site",
            inputLabel: "Query",
            searchLabel: "Search",
            onsearch,
            required: true,
        },
    });
    const field = getByRole("textbox");
    await fireEvent.keyDown(field, { key: "Enter" });
    await fireEvent.click(getByRole("button"));
    expect(onsearch).not.toHaveBeenCalled();
    await fireEvent.input(field, { target: { value: "orange" } });
    await fireEvent.click(getByRole("button"));
    expect(onsearch).toHaveBeenCalledExactlyOnceWith("orange");
});

test("single and multiple selects restore initial choices inside a shadow form", async () => {
    const host = document.body.appendChild(document.createElement("div"));
    try {
        const form = host
            .attachShadow({ mode: "open" })
            .appendChild(document.createElement("form"));
        render(SelectWithExtras, {
            target: form,
            props: { label: "First", value: "b", children: choices },
        });
        render(MultiSelectWithExtras, {
            target: form,
            props: { label: "All", value: ["a", "b"], children: choices },
        });
        const [single, multiple] = form.querySelectorAll("select");
        for (const select of [single, multiple]) {
            select.value = "a";
            await fireEvent.change(select);
        }
        form.reset();
        await afterReset();
        expect(single.value).toBe("b");
        expect(Array.from(multiple.selectedOptions, (option) => option.value)).toEqual(["a", "b"]);
    } finally {
        host.remove();
    }
});
