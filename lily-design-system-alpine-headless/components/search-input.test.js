// search-input.test.js
// SearchInput component test (vitest + jsdom + Alpine)
import { describe, it, expect, vi } from "vitest";
import { mount, tick } from "../test/mount.js";

const el = () => document.querySelector("input.search-input");

describe("SearchInput", () => {
    it("renders the element with its base class", async () => {
        await mount("search-input");
        expect(el()).not.toBeNull();
        expect(el().classList.contains("search-input")).toBe(true);
    });

    const escape = () => {
        const event = new KeyboardEvent("keydown", {
            key: "Escape",
            bubbles: true,
            cancelable: true,
        });
        el().dispatchEvent(event);
        return event;
    };
    it("is a search field", async () => {
        await mount("search-input");
        expect(el().type).toBe("search");
    });
    it("Escape clears the text, fires input and stops there", async () => {
        await mount("search-input");
        const inputs = vi.fn();
        const outside = vi.fn();
        el().addEventListener("input", inputs);
        document.body.addEventListener("keydown", outside);
        el().value = "lily";
        const event = escape();
        document.body.removeEventListener("keydown", outside);
        expect(el().value).toBe("");
        expect(inputs).toHaveBeenCalledTimes(1);
        expect(event.defaultPrevented).toBe(true);
        expect(outside).not.toHaveBeenCalled();
    });
    it("Escape on an empty field passes through", async () => {
        await mount("search-input");
        expect(escape().defaultPrevented).toBe(false);
    });
});
