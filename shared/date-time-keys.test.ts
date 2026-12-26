// @vitest-environment jsdom
import { expect, test } from "vitest";
import { pickerKeyAvailable } from "./date-time-keys";

test.each([{ ctrlKey: true }, { metaKey: true }, { isComposing: true }, { keyCode: 229 }])(
    "reserved keys remain available to the browser or input method (%j)",
    (flags) => {
        const event = new KeyboardEvent("keydown", { key: "ArrowDown", altKey: true, ...flags });
        expect(pickerKeyAvailable(event, true)).toBe(false);
        expect(pickerKeyAvailable(event)).toBe(false);
    },
);

test("only the text field handles Alt+Down and a child can cancel it", () => {
    const event = new KeyboardEvent("keydown", {
        key: "ArrowDown",
        altKey: true,
        cancelable: true,
    });
    expect(pickerKeyAvailable(event, true)).toBe(true);
    expect(pickerKeyAvailable(event)).toBe(false);
    event.preventDefault();
    expect(pickerKeyAvailable(event, true)).toBe(false);
    expect(
        pickerKeyAvailable(new KeyboardEvent("keydown", { key: "ArrowLeft", altKey: true }), true),
    ).toBe(false);
});

test.each(["PageUp", "PageDown", "Tab"])("Shift+%s stays with the dialog", (key) => {
    expect(pickerKeyAvailable(new KeyboardEvent("keydown", { key, shiftKey: true }))).toBe(true);
});
