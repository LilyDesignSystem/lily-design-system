import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, test, vi } from "vitest";

import Subject from "./TagInputDiv";

const field = (label: string) => screen.getByRole("textbox", { name: label }) as HTMLInputElement;

describe("TagInputDiv", () => {
    test("the root is a named group with the base class", () => {
        render(
            <Subject
                label="Add tag"
                className="extra"
            />,
        );
        const root = screen.getByRole("group", { name: "Add tag" });
        expect(root.tagName).toBe("DIV");
        expect(root.classList.contains("tag-input-div")).toBe(true);
        expect(root.classList.contains("extra")).toBe(true);
    });

    test("holds a named text field", () => {
        render(<Subject label="New tag" />);
        expect(field("New tag").type).toBe("text");
        expect(field("New tag").classList.contains("tag-input-div-field")).toBe(true);
    });

    test("the field takes disabled, placeholder, name and required", () => {
        render(
            <Subject
                label="T"
                disabled
                placeholder="P"
                name="n"
                required
            />,
        );
        const input = field("T");
        expect(input.disabled).toBe(true);
        expect(input.placeholder).toBe("P");
        expect(input.name).toBe("n");
        expect(input.required).toBe(true);
    });

    test("passes other attributes to the root", () => {
        render(
            <Subject
                label="T"
                data-testid="ti"
            />,
        );
        expect(screen.getByTestId("ti").tagName).toBe("DIV");
    });

    test("renders the consumer's tags before the field", () => {
        render(
            <Subject label="T">
                <span data-testid="tag">one</span>
            </Subject>,
        );
        expect(screen.getByTestId("tag").nextElementSibling).toBe(field("T"));
    });

    test("Enter adds the trimmed text and clears the value", () => {
        const onAdd = vi.fn();
        const onChange = vi.fn();
        render(
            <Subject
                label="T"
                value="  one  "
                onAdd={onAdd}
                onChange={onChange}
            />,
        );
        fireEvent.keyDown(field("T"), { key: "Enter" });
        expect(onAdd).toHaveBeenCalledWith("one");
        expect(onChange).toHaveBeenCalledWith("");
    });

    test("Enter on blank text adds nothing and stays a normal Enter", () => {
        const onAdd = vi.fn();
        render(
            <Subject
                label="T"
                value="   "
                onAdd={onAdd}
            />,
        );
        const notPrevented = fireEvent.keyDown(field("T"), { key: "Enter" });
        expect(onAdd).not.toHaveBeenCalled();
        expect(notPrevented).toBe(true);
    });

    test("Enter during an IME composition adds nothing", () => {
        const onAdd = vi.fn();
        render(
            <Subject
                label="T"
                value="one"
                onAdd={onAdd}
            />,
        );
        fireEvent.keyDown(field("T"), { key: "Enter", isComposing: true });
        expect(onAdd).not.toHaveBeenCalled();
    });

    // P96-T16: a controlled tag input whose draft survives a rejection.
    test("an onAdd that returns false rejects the tag and keeps the text", () => {
        const onAdd = vi.fn(() => false);
        const onChange = vi.fn();
        render(
            <Subject
                label="T"
                value="too long"
                onAdd={onAdd}
                onChange={onChange}
            />,
        );
        const notPrevented = fireEvent.keyDown(field("T"), { key: "Enter" });
        expect(onAdd).toHaveBeenCalledWith("too long");
        expect(onChange).not.toHaveBeenCalled();
        // Still the tag field's Enter, never a form submit.
        expect(notPrevented).toBe(false);
    });
});

describe("TagInputDiv inputAttributes (tasks.md P96-T53, as Svelte's)", () => {
    test("go on the field; value, onChange and Enter stay the component's", () => {
        const onAdd = vi.fn();
        const onChange = vi.fn();
        const bad = vi.fn();
        render(
            <Subject
                label="Add tag"
                value="ward"
                onAdd={onAdd}
                onChange={onChange}
                inputAttributes={{
                    id: "draft",
                    autoComplete: "off",
                    maxLength: 30,
                    "aria-describedby": "draft-error",
                    onKeyDown: bad,
                }}
            />,
        );
        const input = field("Add tag");
        expect(input.id).toBe("draft");
        expect(input.getAttribute("autocomplete")).toBe("off");
        expect(input.maxLength).toBe(30);
        expect(input.getAttribute("aria-describedby")).toBe("draft-error");
        expect(input.value).toBe("ward");
        fireEvent.keyDown(input, { key: "Enter" });
        expect(onAdd).toHaveBeenCalledWith("ward");
        expect(onChange).toHaveBeenCalledWith("");
        expect(bad).not.toHaveBeenCalled();
    });
});

test("native reset restores the controlled draft and preserves multiline tag parsing", () => {
    const onAdd = vi.fn((tag: string) => tag !== "Keep");
    const onChange = vi.fn();
    render(
        <form>
            <Subject
                label="Tags"
                value={"One\nKeep,Two"}
                parse={(text) => text.split(/[,\n]/)}
                onAdd={onAdd}
                onChange={onChange}
            />
        </form>,
    );
    const input = field("Tags");
    input.value = "Discarded";
    input.form!.reset();
    expect(input.value).toBe("OneKeep,Two");
    fireEvent.keyDown(input, { key: "Enter" });
    expect(onAdd.mock.calls).toEqual([["One"], ["Keep"], ["Two"]]);
    expect(onChange).toHaveBeenCalledExactlyOnceWith("Keep");
});
