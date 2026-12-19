import { afterEach, describe, expect, test } from "vitest";

import { Tooltip } from "./tooltip.js";

if (!customElements.get("lily-tooltip")) customElements.define("lily-tooltip", Tooltip);

afterEach(() => {
    document.body.innerHTML = "";
});

describe("lily-tooltip with trigger-id", () => {
    test("shows on the trigger's keyboard focus and hides on Escape, with the trigger after it in the document", async () => {
        document.body.innerHTML =
            '<lily-tooltip label="Save the draft" trigger-id="save"></lily-tooltip><button type="button" id="save">Save</button>';
        await Promise.resolve();
        const panel = document.querySelector<HTMLElement>(".tooltip")!;
        expect(panel.hidden).toBe(true);
        const button = document.querySelector("button")!;
        button.focus();
        expect(panel.hidden).toBe(false);
        button.dispatchEvent(
            new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }),
        );
        expect(panel.hidden).toBe(true);
    });
});

describe("Tooltip with the trigger element itself (tasks.md P85-T10)", () => {
    test("shows on its keyboard focus, and hides when the trigger is taken away", async () => {
        const button = document.body.appendChild(document.createElement("button"));
        document.body.insertAdjacentHTML("beforeend", '<lily-tooltip label="Save"></lily-tooltip>');
        const host = document.querySelector<Tooltip>("lily-tooltip")!;
        host.trigger = button;
        expect(host.trigger).toBe(button);
        await Promise.resolve();
        expect(document.querySelector<HTMLElement>(".tooltip")!.hidden).toBe(true);
        // jsdom forgets keyboard focus after the test above; the shared tests cover :focus-visible itself.
        button.matches = () => true;
        button.focus();
        await Promise.resolve();
        expect(document.querySelector<HTMLElement>(".tooltip")!.hidden).toBe(false);
        host.trigger = null;
        await Promise.resolve();
        expect(document.querySelector<HTMLElement>(".tooltip")!.hidden).toBe(true);
        button.remove();
    });
});
