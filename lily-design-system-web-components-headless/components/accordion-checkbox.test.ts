import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, test, vi } from "vitest";

import { AccordionCheckbox } from "./accordion-checkbox.js";

if (!customElements.get("lily-accordion-checkbox")) {
    customElements.define("lily-accordion-checkbox", AccordionCheckbox);
}

afterEach(() => {
    document.body.innerHTML = "";
});

function render(html: string): HTMLElement {
    document.body.innerHTML = html;
    return document.body.firstElementChild as HTMLElement;
}

describe("AccordionCheckbox", () => {
    test("the custom element itself is the wrapper (self-is-the-wrapper)", () => {
        const host = render(
            '<lily-accordion-checkbox label="Comments">Tell us more.</lily-accordion-checkbox>',
        );

        expect(host.className).toBe("accordion-checkbox");
    });

    test("renders a linked checkbox, label, and panel", () => {
        const host = render(
            '<lily-accordion-checkbox label="Comments">Tell us more.</lily-accordion-checkbox>',
        );

        const input = host.querySelector("input.accordion-checkbox-input") as HTMLInputElement;
        const label = host.querySelector("label.accordion-checkbox-label") as HTMLLabelElement;
        const panel = host.querySelector(".accordion-checkbox-panel") as HTMLDivElement;

        expect(input.type).toBe("checkbox");
        expect(label.textContent).toBe("Comments");
        expect(label.getAttribute("for")).toBe(input.id);
        expect(input.getAttribute("aria-controls")).toBe(panel.id);
        expect(panel.getAttribute("role")).toBe("region");
        expect(panel.getAttribute("aria-labelledby")).toBe(input.id);
    });

    test("moves original content into the panel", () => {
        const host = render(
            '<lily-accordion-checkbox label="Comments">Tell us more.</lily-accordion-checkbox>',
        );

        expect(host.querySelector(".accordion-checkbox-panel")!.textContent).toBe("Tell us more.");
    });

    test("panel is hidden unless checked", () => {
        const host = render(
            '<lily-accordion-checkbox label="Comments">Content</lily-accordion-checkbox>',
        );

        expect((host.querySelector(".accordion-checkbox-panel") as HTMLElement).hidden).toBe(true);
        expect(host.querySelector("input")!.getAttribute("aria-expanded")).toBe("false");
    });

    test("checked attribute reveals the panel", () => {
        const host = render(
            '<lily-accordion-checkbox label="Comments" checked>Content</lily-accordion-checkbox>',
        );

        expect((host.querySelector(".accordion-checkbox-panel") as HTMLElement).hidden).toBe(false);
        expect(host.querySelector("input")!.getAttribute("aria-expanded")).toBe("true");
    });

    test("a shadow-root collapse returns focus to its own checkbox and clears a removed label", () => {
        const root = document.body
            .appendChild(document.createElement("div"))
            .attachShadow({ mode: "open" });
        root.innerHTML =
            '<lily-accordion-checkbox label="Details" checked><button type="button">More</button></lily-accordion-checkbox>';
        const host = root.querySelector("lily-accordion-checkbox")!;
        const box = root.querySelector("input")!;
        root.querySelector("button")!.focus();
        host.removeAttribute("checked");
        expect(root.activeElement).toBe(box);
        host.removeAttribute("label");
        expect(root.querySelector("label")!.textContent).toBe("");
        const changes = vi.fn();
        host.addEventListener("lily-change", changes);
        box.disabled = true;
        box.dispatchEvent(new Event("change"));
        expect(changes).not.toHaveBeenCalled();
    });

    test("a successful reset survives cancellation and moves focus before hiding content", async () => {
        document.body.innerHTML =
            '<form><lily-accordion-checkbox label="More"><button type="button">Inner</button></lily-accordion-checkbox></form>';
        const form = document.forms[0];
        const box = form.querySelector("input")!;
        const host = form.querySelector("lily-accordion-checkbox")!;
        const changes = vi.fn();
        host.addEventListener("lily-change", changes);
        box.click();
        form.querySelector("button")!.focus();
        form.reset();
        host.setAttribute("label", "Updated");
        form.addEventListener("reset", (e) => e.preventDefault(), { once: true });
        form.reset();
        await new Promise((resolve) => setTimeout(resolve, 5));
        expect(host.querySelector("label")!.textContent).toBe("Updated");
        expect(host.hasAttribute("checked")).toBe(false);
        expect(box.checked).toBe(false);
        expect(box.getAttribute("aria-expanded")).toBe("false");
        expect(document.activeElement).toBe(box);
        expect(changes).toHaveBeenCalledTimes(1);
    });

    test("a later toggle wins on an external form and detached controls release reset listeners", async () => {
        document.body.innerHTML =
            '<form id="other"></form><form><lily-accordion-checkbox label="More"></lily-accordion-checkbox></form>';
        const [external, original] = document.forms;
        const box = original.querySelector("input")!;
        const host = original.querySelector("lily-accordion-checkbox")!;
        box.setAttribute("form", "other");
        box.click();
        original.reset();
        await new Promise((resolve) => setTimeout(resolve, 5));
        expect(box.checked).toBe(true);
        external.reset();
        box.click();
        await new Promise((resolve) => setTimeout(resolve, 5));
        expect(host.hasAttribute("checked")).toBe(true);
        external.reset();
        await new Promise((resolve) => setTimeout(resolve, 5));
        expect(host.hasAttribute("checked")).toBe(false);
        box.click();
        external.reset();
        host.remove();
        await new Promise((resolve) => setTimeout(resolve, 5));
        expect(host.hasAttribute("checked")).toBe(true);
    });

    test("toggling the checkbox reveals the panel and dispatches lily-change", () => {
        const host = render(
            '<lily-accordion-checkbox label="Comments">Content</lily-accordion-checkbox>',
        );
        const input = host.querySelector("input") as HTMLInputElement;
        const handler = vi.fn();
        host.addEventListener("lily-change", handler);

        input.checked = true;
        input.dispatchEvent(new Event("change"));

        expect(host.hasAttribute("checked")).toBe(true);
        expect((host.querySelector(".accordion-checkbox-panel") as HTMLElement).hidden).toBe(false);
        expect(handler).toHaveBeenCalled();
    });

    test("auto-generates a base id when data-id is absent, unique per instance", () => {
        document.body.innerHTML =
            '<lily-accordion-checkbox label="One">A</lily-accordion-checkbox>' +
            '<lily-accordion-checkbox label="Two">B</lily-accordion-checkbox>';
        const [first, second] = Array.from(document.body.children) as HTMLElement[];

        const firstId = first.querySelector("input")!.id;
        const secondId = second.querySelector("input")!.id;
        expect(firstId).not.toBe(secondId);
    });
});

test("Space opens the panel and only a successful reset returns keyboard focus", async () => {
    render(
        '<form><lily-accordion-checkbox label="More"><button type="button">Inside</button></lily-accordion-checkbox></form>',
    );
    const form = document.querySelector("form")!;
    const box = form.querySelector("input")!;
    const panel = form.querySelector<HTMLElement>('[role="region"]')!;
    const child = panel.querySelector("button")!;
    const changed = vi.fn();
    form.addEventListener("lily-change", changed);
    const user = userEvent.setup({ document });
    box.focus();
    await user.keyboard(" ");

    expect(box.checked).toBe(true);
    expect(box.getAttribute("aria-controls")).toBe(panel.id);
    expect(box.getAttribute("aria-expanded")).toBe("true");
    expect(panel.hidden).toBe(false);
    await user.tab();
    expect(document.activeElement).toBe(child);
    form.addEventListener("reset", (event) => event.preventDefault(), { once: true });
    form.reset();
    await new Promise((resolve) => setTimeout(resolve, 5));

    expect(document.activeElement).toBe(child);
    expect(box.checked).toBe(true);
    expect(panel.hidden).toBe(false);
    form.reset();
    await new Promise((resolve) => setTimeout(resolve, 5));

    expect(document.activeElement).toBe(box);
    expect(box.checked).toBe(false);
    expect(box.getAttribute("aria-expanded")).toBe("false");
    expect(panel.hidden).toBe(true);
    expect(changed).toHaveBeenCalledOnce();
    expect(changed.mock.calls[0][0].detail).toEqual({ checked: true });
});
