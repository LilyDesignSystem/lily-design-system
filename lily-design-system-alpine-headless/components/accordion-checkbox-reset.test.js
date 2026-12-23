// accordion-checkbox-reset.test.js
// AccordionCheckbox component test (vitest + jsdom + Alpine)
import { describe, it, expect } from "vitest";
import { mount, snippet, tick } from "../test/mount.js";

const el = () => document.querySelector("div.accordion-checkbox");

describe("AccordionCheckbox", () => {
    it("reset restores the original state, returns panel focus and respects the next edit", async () => {
        await mount("accordion-checkbox", `<form>${snippet("accordion-checkbox")}</form>`);
        const box = el().querySelector("input");
        const panel = el().querySelector('[role="region"]');
        box.click();
        await tick();
        panel.appendChild(document.createElement("button")).focus();
        document.forms[0].reset();
        await tick();
        expect(box.getAttribute("aria-expanded")).toBe("false");
        expect(panel.hidden).toBe(true);
        expect(document.activeElement).toBe(box);
        box.click();
        await tick();
        document.forms[0].reset();
        box.click();
        await tick();
        expect(box.checked).toBe(true);
        expect(panel.hidden).toBe(false);
    });

    it("a checked default survives a cancelled reset and is restored by the next successful reset", async () => {
        await mount(
            "accordion-checkbox",
            `<form>${snippet("accordion-checkbox").replace("lilyCheckboxAccordion(false)", "lilyCheckboxAccordion(true)")}</form>`,
        );
        const box = el().querySelector("input");
        box.click();
        await tick();
        document.forms[0].addEventListener("reset", (e) => e.preventDefault(), { once: true });
        document.forms[0].reset();
        await tick();
        expect(box.checked).toBe(false);
        document.forms[0].reset();
        await tick();
        expect(box.checked).toBe(true);
        expect(box.getAttribute("aria-expanded")).toBe("true");
    });
});
