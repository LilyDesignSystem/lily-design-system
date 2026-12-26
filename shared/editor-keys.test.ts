// @vitest-environment jsdom
import { expect, test } from "vitest";
import { editorToolbarIndex, isEditorShortcut } from "./editor-keys";

function press(target: HTMLElement, init: KeyboardEventInit, cancelled = false): KeyboardEvent {
    const event = new KeyboardEvent("keydown", { cancelable: true, ...init });
    if (cancelled) event.preventDefault();
    target.dispatchEvent(event);
    return event;
}

test("a shortcut requires one intentional command in an editable textarea", () => {
    const field = document.createElement("textarea");
    const group = document.createElement("fieldset");
    group.append(field);
    const cmd = { metaKey: true, key: "b" };
    expect(isEditorShortcut(press(field, cmd))).toBe(true);
    expect(isEditorShortcut(press(field, { key: "k", ctrlKey: true }))).toBe(true);
    expect(isEditorShortcut(press(field, { key: "b" }))).toBe(false);
    expect(isEditorShortcut(press(field, cmd, true))).toBe(false);
    for (const modified of [
        { repeat: true },
        { isComposing: true },
        { keyCode: 229 },
        { shiftKey: true },
        { altKey: true },
    ])
        expect(isEditorShortcut(press(field, { ...cmd, ...modified }))).toBe(false);
    field.readOnly = true;
    expect(isEditorShortcut(press(field, cmd))).toBe(false);
    field.readOnly = false;
    group.disabled = true;
    expect(isEditorShortcut(press(field, cmd))).toBe(false);
});

test("toolbar arrows follow the live direction, while Home and End follow document order", () => {
    const bar = document.createElement("div");
    const items = Array.from({ length: 3 }, () => document.createElement("button"));
    bar.append(...items);
    const move = (index: number, key: string) =>
        editorToolbarIndex(press(items[index], { key }), items);
    expect(move(1, "ArrowLeft")).toBe(0);
    expect(move(2, "ArrowRight")).toBe(2);
    bar.dir = "rtl";
    expect(move(1, "ArrowLeft")).toBe(2);
    expect(move(1, "ArrowRight")).toBe(0);
    expect(move(0, "ArrowRight")).toBe(0);
    expect(move(2, "Home")).toBe(0);
    expect(move(0, "End")).toBe(2);
    expect(move(0, "Tab")).toBe(-1);
    expect(editorToolbarIndex(press(bar, { key: "End" }), items)).toBe(-1);
    expect(editorToolbarIndex(press(items[0], { key: "End" }, true), items)).toBe(-1);
    expect(editorToolbarIndex(press(items[0], { key: "End", isComposing: true }), items)).toBe(-1);
    for (const modifier of [{ altKey: true }, { ctrlKey: true }, { metaKey: true }]) {
        for (const key of ["ArrowRight", "ArrowLeft", "Home", "End"])
            expect(editorToolbarIndex(press(items[1], { key, ...modifier }), items)).toBe(-1);
    }
    items[0].disabled = true;
    expect(move(0, "End")).toBe(-1);
});
