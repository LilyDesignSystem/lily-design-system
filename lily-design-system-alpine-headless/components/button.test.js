// button.test.js
// Button component test (vitest + jsdom + Alpine)
import { describe, it, expect, vi } from "vitest";
import { mount, tick } from "../test/mount.js";

const el = () => document.querySelector("button.button");

describe("Button", () => {
    it("renders the element with its base class", async () => {
        await mount("button");
        expect(el()).not.toBeNull();
        expect(el().classList.contains("button")).toBe(true);
    });

    it("uses the button element", async () => {
        await mount("button");
        expect(el().tagName.toLowerCase()).toBe("button");
    });

    it("x-lily-disabled-focusable refuses a click while aria-disabled, before the page's own handlers", async () => {
        await mount(
            "button",
            '<div x-data="{ busy: true, clicks: 0, submits: 0 }"><form @submit.prevent="submits++">' +
                '<button class="button" @click="clicks++" x-lily-disabled-focusable :aria-disabled="busy">' +
                "Save</button></form></div>",
        );
        const state = window.Alpine.$data(document.querySelector("[x-data]"));
        const outer = vi.fn();
        document.querySelector("form").addEventListener("click", outer);
        el().click();
        await tick();
        expect([state.clicks, state.submits, outer.mock.calls.length]).toEqual([0, 0, 0]);
        expect(el().disabled).toBe(false);
        state.busy = false;
        await tick();
        el().click();
        await tick();
        expect([state.clicks, state.submits, outer.mock.calls.length]).toEqual([1, 1, 1]);
    });
});
