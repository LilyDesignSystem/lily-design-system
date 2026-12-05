// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { render } from "../../test/render.js";
import { autoInit } from "./tooltip.js";

afterEach(() => {
    document.body.innerHTML = "";
});

describe("tooltip with a trigger", () => {
    it("shows on the trigger's keyboard focus and hides on Escape", () => {
        const html = render("tooltip", { id: "t", text: "hi", trigger: "save" }).document.body
            .innerHTML;
        document.body.innerHTML = `<button type="button" id="save">Save</button>${html}`;
        autoInit();
        const tooltip = document.querySelector(".tooltip");
        expect(tooltip.hidden).toBe(true);
        const button = document.querySelector("button");
        button.focus();
        expect(tooltip.hidden).toBe(false);
        button.dispatchEvent(
            new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }),
        );
        expect(tooltip.hidden).toBe(true);
    });
});
