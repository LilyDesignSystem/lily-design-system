import { describe, it, expect, vi } from "vitest";
import { render } from "../../test/render.js";
import { autoInit } from "../widget-init.js";

describe("search-input", () => {
    it("renders an <input type=search> with the base class", () => {
        const { document } = render("search-input", { id: "q" });
        const el = document.querySelector("input");
        expect(el.getAttribute("type")).toBe("search");
        expect(el.classList.contains("search-input")).toBe(true);
    });

    it("defaults name to id", () => {
        const { document } = render("search-input", { id: "q" });
        expect(document.querySelector("input").getAttribute("name")).toBe("q");
    });

    it("renders value", () => {
        const { document } = render("search-input", {
            id: "q",
            value: "flu symptoms",
        });
        expect(document.querySelector("input").getAttribute("value")).toBe("flu symptoms");
    });

    it("sets placeholder and inputmode", () => {
        const { document } = render("search-input", {
            id: "q",
            placeholder: "Search NHS.UK",
            inputmode: "search",
        });
        const el = document.querySelector("input");
        expect(el.getAttribute("placeholder")).toBe("Search NHS.UK");
        expect(el.getAttribute("inputmode")).toBe("search");
    });

    it("supports required, disabled, readonly, aria-invalid", () => {
        const { document } = render("search-input", {
            id: "q",
            required: true,
            disabled: true,
            readonly: true,
            invalid: true,
        });
        const el = document.querySelector("input");
        expect(el.hasAttribute("required")).toBe(true);
        expect(el.hasAttribute("disabled")).toBe(true);
        expect(el.hasAttribute("readonly")).toBe(true);
        expect(el.getAttribute("aria-invalid")).toBe("true");
    });

    it("appends params.classes", () => {
        const { document } = render("search-input", { id: "q", classes: "wide" });
        expect(document.querySelector("input.search-input.wide")).toBeTruthy();
    });

    it("contains no <style> or <script> tags", () => {
        const { html } = render("search-input", { id: "q" });
        expect(html).not.toContain("<style");
        expect(html).not.toContain("<script");
        expect(html).not.toContain("style=");
    });

    it("autoInit makes Escape clear the text and stop there (tasks.md P96-T60)", () => {
        const { document } = render("search-input", { id: "q", value: "flu" });
        const el = document.querySelector("input");
        const view = document.defaultView;
        // Tests run in node: the script's `new Event` must be the document's own.
        vi.stubGlobal("Event", view.Event);
        const escape = () => {
            const event = new view.KeyboardEvent("keydown", {
                key: "Escape",
                bubbles: true,
                cancelable: true,
            });
            el.dispatchEvent(event);
            return event;
        };
        let inputs = 0;
        let outside = 0;
        el.addEventListener("input", () => (inputs += 1));
        document.body.addEventListener("keydown", () => (outside += 1));
        const cleanups = autoInit(document);
        expect(escape().defaultPrevented).toBe(true);
        expect([el.value, inputs, outside]).toEqual(["", 1, 0]);
        expect(escape().defaultPrevented).toBe(false);
        cleanups.forEach((cleanup) => cleanup?.());
        el.value = "flu";
        expect(escape().defaultPrevented).toBe(false);
        vi.unstubAllGlobals();
    });
});
