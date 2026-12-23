// @vitest-environment jsdom
import { expect, it, vi } from "vitest";
import { composerEnter } from "./composer-enter.js";

function fixture() {
    const form = document.createElement("form");
    form.innerHTML = "<fieldset><textarea>draft</textarea><button>Send</button></fieldset>";
    const field = form.querySelector("textarea")!;
    const button = form.querySelector("button")!;
    const submit = vi.spyOn(form, "requestSubmit").mockImplementation(() => {});
    const press = (
        init: KeyboardEventInit = {},
        shortcuts = false,
        send: HTMLButtonElement | null = button,
    ) => {
        const event = new KeyboardEvent("keydown", { key: "Enter", cancelable: true, ...init });
        composerEnter(event, field, send, shortcuts);
        return event.defaultPrevented;
    };
    return { form, field, button, submit, press };
}

it("uses the submit button and only opts into Ctrl/Cmd shortcuts explicitly", () => {
    const { press, button, submit } = fixture();
    expect(press()).toBe(true);
    expect(press({ ctrlKey: true }, true)).toBe(true);
    expect(press({ metaKey: true }, true)).toBe(true);
    expect(submit.mock.calls).toEqual([[button], [button], [button]]);
});

it("leaves modified, composing, cancelled and disabled input alone", () => {
    const { form, field, button, submit, press } = fixture();
    for (const init of [
        { key: "x" },
        { shiftKey: true },
        { altKey: true },
        { ctrlKey: true },
        { metaKey: true },
        { isComposing: true },
        { keyCode: 229 },
    ]) {
        expect(press(init)).toBe(false);
    }
    const cancelled = new KeyboardEvent("keydown", { key: "Enter", cancelable: true });
    cancelled.preventDefault();
    composerEnter(cancelled, field, button);
    form.querySelector("fieldset")!.disabled = true;
    expect(press()).toBe(false);
    expect(submit).not.toHaveBeenCalled();
});

it("consumes Enter without sending repeated, empty or unavailable actions", () => {
    const { field, button, submit, press } = fixture();
    expect(press({ repeat: true })).toBe(true);
    expect(press({}, false, null)).toBe(true);
    field.value = "  ";
    expect(press()).toBe(true);
    field.value = "draft";
    button.type = "button";
    expect(press()).toBe(true);
    button.type = "submit";
    button.disabled = true;
    expect(press()).toBe(true);
    button.disabled = false;
    button.remove();
    expect(press()).toBe(true);
    field.remove();
    expect(press()).toBe(true);
    expect(submit).not.toHaveBeenCalled();
});
