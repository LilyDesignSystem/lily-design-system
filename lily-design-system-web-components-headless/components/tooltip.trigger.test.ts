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
