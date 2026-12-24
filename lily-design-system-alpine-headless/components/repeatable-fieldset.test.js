// repeatable-fieldset.test.js
// RepeatableFieldset component test (vitest + jsdom + Alpine)
import { describe, it, expect, vi } from "vitest";
import { mount, tick } from "../test/mount.js";

const el = () => document.querySelector("fieldset.repeatable-fieldset");

describe("RepeatableFieldset", () => {
    it("renders the element with its base class", async () => {
        await mount("repeatable-fieldset");
        expect(el()).not.toBeNull();
        expect(el().classList.contains("repeatable-fieldset")).toBe(true);
    });

    it("uses the fieldset element", async () => {
        await mount("repeatable-fieldset");
        expect(el().tagName.toLowerCase()).toBe("fieldset");
    });
    it("omits disabled rows and restores index zero even when both values match", async () => {
        await mount("repeatable-fieldset");
        const form = document.body.appendChild(document.createElement("form"));
        const group = form.appendChild(el());
        const row = group.querySelector(".repeatable-fieldset-item");
        const remove = row.querySelector(".repeatable-fieldset-remove");
        for (const field of group.querySelectorAll("input")) field.value = "Same";
        const entries = () => [...new FormData(form, remove)];
        row.disabled = true;
        const disabledRow = entries();
        row.disabled = false;
        group.disabled = true;
        const disabledGroup = entries();
        group.disabled = false;
        expect([disabledRow, disabledGroup, entries()]).toEqual([
            [["medicine-1", "Same"]],
            [],
            [
                ["medicine-0", "Same"],
                ["medicines-remove", "0"],
                ["medicine-1", "Same"],
            ],
        ]);
    });
});
