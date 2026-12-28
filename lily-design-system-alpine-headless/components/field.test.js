// field.test.js
// Field component test (vitest + jsdom + Alpine)
import { describe, it, expect, vi } from "vitest";
import { mount, tick } from "../test/mount.js";

const el = () => document.querySelector("div.field");

describe("Field", () => {
    it("renders the element with its base class", async () => {
        await mount("field");
        expect(el()).not.toBeNull();
        expect(el().classList.contains("field")).toBe(true);
    });

    it("links the description and the shown error to the label's control, keeping the consumer's ids", async () => {
        await mount(
            "field",
            '<div class="field" x-data="lilyField"><label for="name">Full name</label><p class="field-description" id="name-desc">As on your passport</p><input id="name" aria-describedby="name-counter"><div id="messages" hidden><p class="field-error" id="name-error">Enter your full name</p></div></div>',
        );
        const input = document.getElementById("name");
        expect(input.getAttribute("aria-describedby")).toBe("name-desc name-counter");
        expect(input.hasAttribute("aria-invalid")).toBe(false);
        expect(el().hasAttribute("data-invalid")).toBe(false);
        document.getElementById("messages").hidden = false;
        await tick();
        expect(el().getAttribute("data-invalid")).toBe("");
        expect(input.getAttribute("aria-describedby")).toBe("name-desc name-error name-counter");
        expect(input.getAttribute("aria-invalid")).toBe("true");
    });
});
