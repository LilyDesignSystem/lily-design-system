// Expander from the Roadmaps integration (tasks.md P85-T7, finding 9): the region stays in the page (hidden while collapsed), and focus follows the region.
import { afterEach, describe, expect, test } from "vitest";
import { Expander } from "./expander.js";

if (!customElements.get("lily-expander")) customElements.define("lily-expander", Expander);

afterEach(() => {
    document.body.innerHTML = "";
});

function setup(attrs: string) {
    document.body.innerHTML = `<button id="outside">Elsewhere</button><lily-expander label="Details" ${attrs}><input aria-label="Name"><button type="button">Done</button></lily-expander>`;
    const host = document.querySelector("lily-expander")!;
    return { host, trigger: host.querySelector<HTMLButtonElement>(":scope > button")! };
}

describe("Expander (P85-T7)", () => {
    test("collapsing with focus inside the region returns focus to the trigger", () => {
        const { host, trigger } = setup("expanded");
        host.querySelector<HTMLInputElement>("input")!.focus();
        host.removeAttribute("expanded");
        expect(document.activeElement).toBe(trigger);
    });

    test("collapsing with focus elsewhere leaves it there", () => {
        const { host } = setup("expanded");
        const outside = document.querySelector<HTMLButtonElement>("#outside")!;
        outside.focus();
        host.removeAttribute("expanded");
        expect(document.activeElement).toBe(outside);
    });

    test("focus-on-open moves focus to the first control on opening, never on the first render", () => {
        const { host, trigger } = setup("expanded focus-on-open");
        expect(document.activeElement).toBe(document.body);
        host.removeAttribute("expanded");
        trigger.click();
        expect(document.activeElement).toBe(host.querySelector("input"));
    });

    test("without focus-on-open, opening leaves focus on the trigger", () => {
        const { trigger } = setup("");
        trigger.focus();
        trigger.click();
        expect(document.activeElement).toBe(trigger);
    });
});
