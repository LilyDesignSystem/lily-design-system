import { render } from "@testing-library/vue";
import { nextTick } from "vue";
import { afterEach, describe, expect, test } from "vitest";

import Subject from "./Tooltip.vue";

afterEach(() => {
    document.body.innerHTML = "";
});

describe("Tooltip with triggerId", () => {
    test("shows on the trigger's keyboard focus and hides on Escape", async () => {
        const button = document.body.appendChild(document.createElement("button"));
        button.id = "save";
        const { unmount } = render(Subject, {
            props: { label: "Save the draft", triggerId: "save" },
        });
        const panel = () => document.querySelector<HTMLElement>(".tooltip")!;
        await nextTick();
        expect(panel().hidden).toBe(true);
        button.focus();
        await nextTick();
        expect(panel().hidden).toBe(false);
        button.dispatchEvent(
            new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }),
        );
        await nextTick();
        expect(panel().hidden).toBe(true);
        unmount();
    });
});
