import { fireEvent, render, screen } from "@testing-library/vue";
import { describe, expect, onTestFinished, test, vi } from "vitest";
import { nextTick } from "vue";

import Subject from "../../components/TagInputDiv.vue";

const field = (label: string) => screen.getByRole("textbox", { name: label }) as HTMLInputElement;

describe("TagInputDiv", () => {
    test("the root is a named group with the base class", () => {
        render(Subject, { props: { label: "Add tag" }, attrs: { class: "extra" } });
        const root = screen.getByRole("group", { name: "Add tag" });
        expect(root.tagName).toBe("DIV");
        expect(root.classList.contains("tag-input-div")).toBe(true);
        expect(root.classList.contains("extra")).toBe(true);
    });

    test("the group and field share the caller's visible label", () => {
        const label = document.createElement("span");
        label.id = "tag-heading";
        label.textContent = "Étiquettes";
        document.body.append(label);
        try {
            render(Subject, { attrs: { "aria-labelledby": label.id } });
            const group = screen.getByRole("group", { name: label.textContent });
            expect(group.getAttribute("aria-labelledby")).toBe(label.id);
            expect(field(label.textContent).getAttribute("aria-labelledby")).toBe(label.id);
            expect(field(label.textContent).hasAttribute("aria-label")).toBe(false);
        } finally {
            label.remove();
        }
    });

    test("holds a named text field", () => {
        render(Subject, { props: { label: "New tag" } });
        expect(field("New tag").type).toBe("text");
        expect(field("New tag").classList.contains("tag-input-div-field")).toBe(true);
    });

    test("the field takes disabled, placeholder, name and required", () => {
        render(Subject, {
            props: { label: "T", disabled: true, placeholder: "P", name: "n", required: true },
        });
        const input = field("T");
        expect(input.disabled).toBe(true);
        expect(input.placeholder).toBe("P");
        expect(input.name).toBe("n");
        expect(input.required).toBe(true);
    });

    test("passes other attributes to the root", () => {
        render(Subject, { props: { label: "T" }, attrs: { "data-testid": "ti" } });
        expect(screen.getByTestId("ti").tagName).toBe("DIV");
    });

    test("renders the consumer's tags before the field", () => {
        render(Subject, {
            props: { label: "T" },
            slots: { default: '<span data-testid="tag">one</span>' },
        });
        expect(screen.getByTestId("tag").nextElementSibling).toBe(field("T"));
    });

    test("Enter during an IME composition adds nothing", async () => {
        const { emitted } = render(Subject, { props: { label: "T", modelValue: "one" } });
        await fireEvent.keyDown(field("T"), { key: "Enter", isComposing: true });
        expect(emitted().add).toBeUndefined();
    });
});

// Regression: the Enter handler called `onadd?.()`, an identifier the
// component never declared, so submitting a tag threw a ReferenceError.
// React's TagInputDiv exposes this as an `onAdd` callback; Vue's idiom is an
// emit, so the contract is now an `add` event.
describe("TagInputDiv add event", () => {
    test("emits add with the trimmed value on Enter", async () => {
        const { emitted } = render(Subject, {
            props: { label: "Add tag", modelValue: "  vue  " },
        });
        const input = field("Add tag");
        await fireEvent.keyDown(input, { key: "Enter" });
        expect(emitted().add).toEqual([["vue"]]);
    });

    test("clears the model after adding", async () => {
        const { emitted } = render(Subject, {
            props: { label: "Add tag", modelValue: "vue" },
        });
        await fireEvent.keyDown(field("Add tag"), { key: "Enter" });
        expect(emitted()["update:modelValue"]).toEqual([[""]]);
    });

    test("does not emit add for a blank value", async () => {
        const { emitted } = render(Subject, {
            props: { label: "Add tag", modelValue: "   " },
        });
        await fireEvent.keyDown(field("Add tag"), { key: "Enter" });
        expect(emitted().add).toBeUndefined();
    });

    // P96-T16: a controlled tag input whose draft survives a rejection.
    test("an onadd that returns false rejects the tag and keeps the text", async () => {
        const onadd = vi.fn(() => false);
        const { emitted } = render(Subject, {
            props: { label: "Add tag", modelValue: "too long", onadd },
        });
        const enter = new KeyboardEvent("keydown", {
            key: "Enter",
            bubbles: true,
            cancelable: true,
        });
        field("Add tag").dispatchEvent(enter);
        await nextTick();
        expect(onadd).toHaveBeenCalledWith("too long");
        expect(emitted().add).toEqual([["too long"]]);
        expect(emitted()["update:modelValue"]).toBeUndefined();
        expect(field("Add tag").value).toBe("too long");
        // Still the tag field's Enter, never a form submit.
        expect(enter.defaultPrevented).toBe(true);
    });

    test("an onadd that accepts still clears the field", async () => {
        const onadd = vi.fn(() => true);
        const { emitted } = render(Subject, {
            props: { label: "Add tag", modelValue: "ok", onadd },
        });
        await fireEvent.keyDown(field("Add tag"), { key: "Enter" });
        expect(emitted()["update:modelValue"]).toEqual([[""]]);
    });
});

test("cancelled, composing and non-editable actions leave the draft and parser alone", () => {
    const parse = vi.fn((text: string) => text.split(","));
    const add = vi.fn();
    render(Subject, { props: { label: "Tags", modelValue: "draft", parse, onadd: add } });
    const input = field("Tags");
    const enterKey = (extra: KeyboardEventInit = {}) =>
        new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true, ...extra });
    const cancelled = enterKey();
    cancelled.preventDefault();
    input.dispatchEvent(cancelled);
    expect(input.dispatchEvent(enterKey({ keyCode: 229 }))).toBe(true);
    input.readOnly = true;
    expect(input.dispatchEvent(enterKey())).toBe(true);
    input.readOnly = false;
    const group = document.createElement("fieldset");
    group.disabled = true;
    input.before(group);
    group.append(input);
    expect(input.dispatchEvent(enterKey())).toBe(true);
    const pasteEvent = new Event("paste", { bubbles: true, cancelable: true });
    Object.defineProperty(pasteEvent, "clipboardData", { value: { getData: () => "a,b" } });
    expect(input.dispatchEvent(pasteEvent)).toBe(true);
    expect(input.value).toBe("draft");
    expect(parse).not.toHaveBeenCalled();
    expect(add).not.toHaveBeenCalled();
    group.disabled = false;
    expect(input.dispatchEvent(enterKey())).toBe(false);
    expect(add).toHaveBeenCalledOnce();
});

function resetPage(initial: string) {
    const offer = vi.fn((tag: string) => tag !== "Keep");
    const form = document.body.appendChild(document.createElement("form"));
    onTestFinished(() => form.remove());
    const page = render(Subject, {
        container: form,
        props: {
            label: "Tags",
            modelValue: initial,
            parse: (text: string) => text.split(/[,\n]/),
            onadd: offer,
        },
    });
    const input = field("Tags");
    const edit = (text: string) => fireEvent.update(input, text);
    const settle = async () => {
        await new Promise((resolve) => setTimeout(resolve, 5));
        await nextTick();
        expect(page.emitted()["update:modelValue"]?.at(-1)).toEqual([input.value]);
    };
    return { input, edit, settle, offer };
}

function enter(input: HTMLInputElement) {
    const event = new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true });
    input.dispatchEvent(event);
    return event;
}

test.each([
    { initial: "", offered: [], rest: "" },
    { initial: "Original", offered: ["Original"], rest: "" },
    { initial: "One\nKeep,Two", offered: ["One", "Keep", "Two"], rest: "Keep" },
])(
    "Enter immediately after reset uses $initial and the reset never replays",
    async ({ initial, offered, rest }) => {
        const { input, edit, settle, offer } = resetPage(initial);
        await edit("Discarded");
        input.form!.reset();
        expect(enter(input).defaultPrevented).toBe(offered.length > 0);
        await settle();
        expect(offer.mock.calls.map(([tag]) => tag)).toEqual(offered);
        expect(input.value).toBe(rest);
    },
);

test("a cancelled reset keeps the draft and a later edit supersedes a successful reset", async () => {
    const { input, edit, settle, offer } = resetPage("Original");
    await edit("Current");
    input.form!.addEventListener("reset", (e) => e.preventDefault(), { once: true });
    input.form!.reset();
    enter(input);
    input.form!.reset();
    await edit("New");
    await settle();
    expect(input.value).toBe("New");
    enter(input);
    expect(offer.mock.calls).toEqual([["Current"], ["New"]]);
});

test("a rejected paste after reset stays in the restored draft", async () => {
    const { input, edit, settle, offer } = resetPage("AB");
    await edit("Discarded");
    input.form!.reset();
    input.setSelectionRange(1, 1);
    const event = new Event("paste", { bubbles: true, cancelable: true });
    Object.defineProperty(event, "clipboardData", { value: { getData: () => "One,Keep" } });
    expect(input.dispatchEvent(event)).toBe(false);
    await settle();
    expect(offer.mock.calls).toEqual([["One"], ["Keep"]]);
    expect(input.value).toBe("AKeepB");
});

test("accepting a restored tag clears the field even if the previous model was empty", async () => {
    const { input, edit, settle, offer } = resetPage("Original");
    await edit("");
    input.form!.reset();
    enter(input);
    await settle();
    expect(offer.mock.calls).toEqual([["Original"]]);
    expect(input.value).toBe("");
});

test("a rejected draft survives a second immediate Enter without replaying accepted tags", async () => {
    const { input, edit, settle, offer } = resetPage("One,Keep");
    await edit("Discarded");
    input.form!.reset();
    enter(input);
    enter(input);
    await settle();
    expect(offer.mock.calls).toEqual([["One"], ["Keep"], ["Keep"]]);
    expect(input.value).toBe("Keep");
});

test("an add callback can start a new draft during the first Enter after reset", async () => {
    const { input, edit, settle, offer } = resetPage("Original");
    await edit("Discarded");
    offer.mockImplementationOnce(() => {
        input.value = "Next";
        input.dispatchEvent(new Event("input", { bubbles: true }));
        return true;
    });
    input.form!.reset();
    enter(input);
    await settle();
    expect(offer.mock.calls).toEqual([["Original"]]);
    expect(input.value).toBe("Next");
});
