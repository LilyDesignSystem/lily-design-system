// switch-button.test.js
// SwitchButton component test (vitest + jsdom + Alpine)
import { describe, it, expect, vi } from "vitest";
import { mount, tick } from "../test/mount.js";

const el = () => document.querySelector("button.switch-button");

describe("SwitchButton", () => {
    it("renders the element with its base class", async () => {
        await mount("switch-button");
        expect(el()).not.toBeNull();
        expect(el().classList.contains("switch-button")).toBe(true);
    });

    it('has role="switch" and starts unchecked', async () => {
        await mount("switch-button");
        expect(el().getAttribute("role")).toBe("switch");
        expect(el().getAttribute("aria-checked")).toBe("false");
    });
    it("toggles aria-checked on click", async () => {
        await mount("switch-button");
        el().click();
        await tick();
        expect(el().getAttribute("aria-checked")).toBe("true");
    });
    it("a later cancellation preserves a reset and a fresh click supersedes it", async () => {
        await mount(
            "switch-button",
            '<form id="f"><button class="switch-button" x-data="lilySwitchButton(false)" x-bind="button" aria-label="Reminders"><input type="hidden" name="r" value="yes" x-bind="field"></button></form>',
        );
        const form = document.getElementById("f");
        el().click();
        await tick();
        form.reset();
        form.addEventListener("reset", (event) => event.preventDefault(), { once: true });
        form.reset();
        await tick();
        await tick();
        expect(new FormData(form).get("r")).toBeNull();
        form.reset();
        el().click();
        await tick();
        await tick();
        expect(new FormData(form).get("r")).toBe("yes");
    });
    it("with a hidden field, the form sends its value only while on, and a reset restores the first state", async () => {
        await mount(
            "switch-button",
            '<form id="f"><button class="switch-button" x-data="lilySwitchButton(false)" x-bind="button" aria-label="Reminders"><input type="hidden" name="reminders" value="yes" x-bind="field"></button></form>',
        );
        const form = document.getElementById("f");
        expect(new FormData(form).get("reminders")).toBeNull();
        el().click();
        await tick();
        expect(new FormData(form).get("reminders")).toBe("yes");
        form.reset();
        await tick();
        await tick();
        expect(el().getAttribute("aria-checked")).toBe("false");
        expect(new FormData(form).get("reminders")).toBeNull();
    });
});
