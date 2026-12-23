// accordion-checkbox-reset.test.js
// AccordionCheckbox component test (vitest + jsdom + Alpine)
import userEvent from "@testing-library/user-event";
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

it("Space opens the panel and only a successful reset returns keyboard focus", async () => {
    await mount("accordion-checkbox", "<form>" + snippet("accordion-checkbox") + "</form>");
    const form = document.forms[0];
    const box = el().querySelector("input");
    const panel = el().querySelector('[role="region"]');
    const child = panel.appendChild(document.createElement("button"));
    const user = userEvent.setup({ document });
    box.focus();
    await user.keyboard(" ");
    await tick();
    expect(box.checked).toBe(true);
    expect(box.getAttribute("aria-controls")).toBe(panel.id);
    expect(box.getAttribute("aria-expanded")).toBe("true");
    expect(panel.hidden).toBe(false);
    await user.tab();
    expect(document.activeElement).toBe(child);
    form.addEventListener("reset", (event) => event.preventDefault(), { once: true });
    form.reset();
    await new Promise((resolve) => setTimeout(resolve, 5));
    await tick();
    expect(document.activeElement).toBe(child);
    expect(box.checked).toBe(true);
    expect(panel.hidden).toBe(false);
    form.reset();
    await new Promise((resolve) => setTimeout(resolve, 5));
    await tick();
    expect(document.activeElement).toBe(box);
    expect(box.checked).toBe(false);
    expect(box.getAttribute("aria-expanded")).toBe("false");
    expect(panel.hidden).toBe(true);
});
