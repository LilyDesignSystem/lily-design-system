// @vitest-environment jsdom
import { afterEach, describe, expect, test } from "vitest";

import { selectText } from "./select-text";

afterEach(() => {
    document.body.innerHTML = "";
});

describe("selectText (tasks.md P85-T9)", () => {
    test.each(["input", "textarea"] as const)("a %s is focused and its value selected", (tag) => {
        const field = document.body.appendChild(document.createElement(tag));
        field.value = "https://example.com";
        selectText(field);
        expect(document.activeElement).toBe(field);
        expect([field.selectionStart, field.selectionEnd]).toEqual([0, field.value.length]);
    });

    test("any other element's contents replace the selection", () => {
        document.body.innerHTML = "<p>before</p><code>abc</code>";
        getSelection()!.selectAllChildren(document.querySelector("p")!);
        selectText(document.querySelector("code")!);
        expect(getSelection()!.toString()).toBe("abc");
    });

    test("selecting inside a frame leaves the parent selection intact", () => {
        const parent = document.body.appendChild(document.createElement("p"));
        parent.textContent = "parent";
        const frame = document.body.appendChild(document.createElement("iframe"));
        const doc = frame.contentDocument!;
        const code = doc.body.appendChild(doc.createElement("code"));
        code.textContent = "子";
        document.getSelection()!.selectAllChildren(parent);
        selectText(code);
        expect(doc.getSelection()!.toString()).toBe("子");
        expect(document.getSelection()!.toString()).toBe("parent");
    });
});
