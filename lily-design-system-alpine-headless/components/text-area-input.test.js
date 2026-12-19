// text-area-input.test.js
// TextAreaInput component test (vitest + jsdom + Alpine)
import { describe, it, expect, vi } from "vitest";
import { mount, tick } from "../test/mount.js";

const el = () => document.querySelector("textarea.text-area-input");
import { snippet } from "../test/mount.js";
const press = async (target, key, init = {}) => {
    target.dispatchEvent(
        new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true, ...init }),
    );
    await tick();
};
const type = async (field, text) => {
    field.value = text;
    field.dispatchEvent(new Event("input", { bubbles: true }));
    await tick();
};

describe("TextAreaInput", () => {
    it("renders the element with its base class", async () => {
        await mount("text-area-input");
        expect(el()).not.toBeNull();
        expect(el().classList.contains("text-area-input")).toBe(true);
    });

    it("x-lily-auto-resize fits the height to the text, on typing and when the bound text changes; without it nothing is set", async () => {
        await mount("text-area-input");
        expect(el().hasAttribute("data-auto-resize")).toBe(false);
        expect(el().style.height).toBe("");
        let height = 72;
        const spy = vi
            .spyOn(HTMLTextAreaElement.prototype, "scrollHeight", "get")
            .mockImplementation(() => height);
        await mount(
            "text-area-input",
            '<div x-data="{ text: 1 }"><textarea class="text-area-input" aria-label="Notes" x-model="text" x-lily-auto-resize="text"></textarea><button @click="text = 2">Set</button></div>',
        );
        expect(el().getAttribute("data-auto-resize")).toBe("");
        expect(el().style.height).toBe("72px");
        height = 24;
        await type(el(), "");
        expect(el().style.height).toBe("24px");
        height = 48;
        document.querySelector("button").click();
        await tick();
        expect(el().style.height).toBe("48px");
        await mount(
            "text-area-input",
            '<textarea class="text-area-input" aria-label="Notes" x-lily-auto-resize></textarea>',
        );
        expect(el().style.height).toBe("48px");
        spy.mockRestore();
    });
});
