// Visible names (tasks.md P85-T24): with no label, a <label for> or aria-labelledby written in the markup names the
// control, so the plugin renders no aria-label of its own.
import { describe, it, expect } from "vitest";
import { mount, snippet, tick } from "../test/mount.js";

const named = (args) =>
    snippet("editable").replace("lilyEditable('', false, '')", "lilyEditable(" + args + ")");

describe("Editable with no label", () => {
    it("renders no aria-label on the button or the field, before or after an edit", async () => {
        await mount("editable", named("'Ward 4', false, ''"));
        const root = document.querySelector("div.editable");
        const labelled = () => root.querySelectorAll("[aria-label]").length;
        expect(labelled()).toBe(0);
        root.querySelector("button").click();
        await tick();
        const field = root.querySelector("input");
        field.value = "Ward 5";
        field.dispatchEvent(new Event("input", { bubbles: true }));
        field.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
        await tick();
        expect(root.querySelector("button").textContent).toBe("Ward 5");
        expect(labelled()).toBe(0);
    });
});
