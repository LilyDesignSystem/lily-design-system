import { fireEvent, render } from "@testing-library/react";
import type { SyntheticEvent } from "react";
import { expect, test, vi } from "vitest";
import ButtonInput from "./ButtonInput";
import SubmitInput from "./SubmitInput";
import ResetInput from "./ResetInput";
import ImageInput from "./ImageInput";

for (const [type, Control] of [
    ["button", ButtonInput],
    ["submit", SubmitInput],
    ["reset", ResetInput],
    ["image", ImageInput],
] as const) {
    test(type + " input blocks callbacks and form actions while focusable and disabled", () => {
        const click = vi.fn(),
            bubble = vi.fn();
        const submit = vi.fn((event: SyntheticEvent) => event.preventDefault());
        const reset = vi.fn();
        const form = (disabled: boolean) => (
            <form
                onSubmit={submit}
                onReset={reset}
                onClick={bubble}
            >
                <input
                    aria-label="Title"
                    defaultValue="Draft"
                />
                <Control
                    value="Save"
                    alt="Save"
                    src="save.svg"
                    aria-disabled={disabled}
                    onClick={click}
                />
            </form>
        );
        const { getByRole, rerender } = render(form(true));
        const action = getByRole("button", { name: "Save" });
        const title = getByRole("textbox") as HTMLInputElement;
        fireEvent.change(title, { target: { value: "Edited" } });
        action.focus();
        expect(document.activeElement).toBe(action);
        expect(fireEvent.click(action)).toBe(false);
        for (const callback of [click, bubble, submit, reset])
            expect(callback).not.toHaveBeenCalled();
        expect(title.value).toBe("Edited");
        rerender(form(false));
        fireEvent.click(action);
        expect(click).toHaveBeenCalledTimes(1);
        expect(bubble).toHaveBeenCalledTimes(1);
        expect(submit).toHaveBeenCalledTimes(type === "image" || type === "submit" ? 1 : 0);
        expect(reset).toHaveBeenCalledTimes(type === "reset" ? 1 : 0);
        expect(title.value).toBe(type === "reset" ? "Draft" : "Edited");
    });
    test(type + " input guards activation keys and leaves navigation and composition alone", () => {
        const capture = vi.fn(),
            bubble = vi.fn();
        const { getByRole } = render(
            <Control
                value="Save"
                alt="Save"
                src="save.svg"
                aria-disabled="true"
                onKeyDownCapture={capture}
                onKeyUpCapture={capture}
                onKeyDown={bubble}
                onKeyUp={bubble}
            />,
        );
        const action = getByRole("button");
        for (const send of [fireEvent.keyDown, fireEvent.keyUp]) {
            for (const key of ["Enter", " "]) expect(send(action, { key })).toBe(false);
        }
        expect(capture).not.toHaveBeenCalled();
        expect(bubble).not.toHaveBeenCalled();
        expect(fireEvent.keyDown(action, { key: "Escape" })).toBe(true);
        expect(fireEvent.keyUp(action, { key: "Tab" })).toBe(true);
        expect(fireEvent.keyDown(action, { key: "Enter", isComposing: true })).toBe(true);
        expect(fireEvent.keyUp(action, { key: " ", keyCode: 229 })).toBe(true);
        expect(capture).toHaveBeenCalledTimes(4);
        expect(bubble).toHaveBeenCalledTimes(4);
    });
}
