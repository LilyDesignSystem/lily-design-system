import { afterEach, describe, expect, test } from "vitest";

import { Expander } from "./expander.js";

if (!customElements.get("lily-expander")) {
    customElements.define("lily-expander", Expander);
}

afterEach(() => {
    document.body.innerHTML = "";
});

function render(html: string): HTMLElement {
    document.body.innerHTML = html;
    return document.body.firstElementChild as HTMLElement;
}

describe("Expander", () => {
    test("renders a button and a role=region content wrapper", () => {
        const host = render('<lily-expander label="Show details"><p>Details</p></lily-expander>');

        const button = host.querySelector("button") as HTMLButtonElement;
        const region = host.querySelector('[role="region"]') as HTMLElement;
        expect(host.className).toBe("expander");
        expect(button.textContent).toBe("Show details");
        expect(region.getAttribute("aria-label")).toBe("Show details");
    });

    test("button aria-expanded/aria-controls link to the content region", () => {
        const host = render('<lily-expander label="Show details"><p>Details</p></lily-expander>');

        const button = host.querySelector("button")!;
        const region = host.querySelector('[role="region"]') as HTMLElement;
        expect(button.getAttribute("aria-controls")).toBe(region.id);
        expect(region.id).not.toBe("");
    });

    test("content is hidden by default and visible when expanded", () => {
        const closed = render('<lily-expander label="Show details"><p>Details</p></lily-expander>');
        expect(closed.querySelector('[role="region"]')!.hasAttribute("hidden")).toBe(true);
        expect(closed.querySelector("button")!.getAttribute("aria-expanded")).toBe("false");

        const open = render(
            '<lily-expander label="Show details" expanded><p>Details</p></lily-expander>',
        );
        expect(open.querySelector('[role="region"]')!.hasAttribute("hidden")).toBe(false);
        expect(open.querySelector("button")!.getAttribute("aria-expanded")).toBe("true");
    });

    test("clicking the button toggles expanded", () => {
        const host = render('<lily-expander label="Show details"><p>Details</p></lily-expander>');

        host.querySelector("button")!.dispatchEvent(new MouseEvent("click", { bubbles: true }));
        expect(host.hasAttribute("expanded")).toBe(true);

        host.querySelector("button")!.dispatchEvent(new MouseEvent("click", { bubbles: true }));
        expect(host.hasAttribute("expanded")).toBe(false);
    });

    test("preserves the expandable content", () => {
        const host = render(
            '<lily-expander label="Show details"><p>Advanced settings go here.</p></lily-expander>',
        );

        expect(host.querySelector("p")!.textContent).toBe("Advanced settings go here.");
    });

    // The stable sub-classes a theme styles (components/expander; tasks.md P96-T75).
    test("the button and the content carry their sub-classes", () => {
        const host = render('<lily-expander label="More" expanded><p>C</p></lily-expander>');
        expect(host.querySelector("button")!.className).toBe("expander-trigger");
        expect(host.querySelector("[role=region]")!.className).toBe("expander-content");
    });

    // trigger, actions and region, as in the Svelte and React catalogs (tasks.md P96-T75).
    test("the trigger slot is the button's content; actions sit beside it, not inside", () => {
        const host = render(
            '<lily-expander label="More" expanded><span slot="trigger">Summary</span><button slot="actions" type="button" data-clear>Clear</button><p>C</p></lily-expander>',
        );
        const button = host.querySelector<HTMLButtonElement>("button.expander-trigger")!;
        expect(button.textContent!.trim()).toBe("Summary");
        const clear = host.querySelector("[data-clear]")!;
        expect(button.contains(clear)).toBe(false);
        expect(clear.closest(".expander-actions")!.previousElementSibling).toBe(button);
        expect(host.querySelector(".expander-actions")!.nextElementSibling!.className).toBe(
            "expander-content",
        );
        host.setAttribute("label", "Other");
        expect(host.querySelector(".expander-trigger")!.textContent!.trim()).toBe("Summary");
    });

    test("without those slots the button shows the label and there is no actions wrapper", () => {
        const host = render('<lily-expander label="More"><p>C</p></lily-expander>');
        expect(host.querySelector("button")!.textContent!.trim()).toBe("More");
        expect(host.querySelector(".expander-actions")).toBeNull();
    });

    test('region="false": the content is not a second labelled region, and focus still returns', () => {
        const host = render(
            '<lily-expander label="More" expanded region="false"><button type="button">Done</button></lily-expander>',
        );
        const content = host.querySelector(".expander-content")!;
        expect(content.hasAttribute("role")).toBe(false);
        expect(content.hasAttribute("aria-label")).toBe(false);
        expect(host.querySelector("button")!.getAttribute("aria-controls")).toBe(content.id);
        host.querySelector<HTMLButtonElement>(".expander-content button")!.focus();
        host.removeAttribute("expanded");
        expect(document.activeElement).toBe(host.querySelector(".expander-trigger"));
    });
});
