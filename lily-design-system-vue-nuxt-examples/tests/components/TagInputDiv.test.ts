import { fireEvent, render, screen } from "@testing-library/vue";
import { describe, expect, test, vi } from "vitest";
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
