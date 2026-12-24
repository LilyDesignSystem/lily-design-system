// date-field.test.js
// DateField component test (vitest + jsdom + Alpine)
import { describe, it, expect, vi } from "vitest";
import { mount, tick } from "../test/mount.js";

const el = () => document.querySelector("fieldset.date-field");

describe("DateField", () => {
    it("renders the element with its base class", async () => {
        await mount("date-field");
        expect(el()).not.toBeNull();
        expect(el().classList.contains("date-field")).toBe(true);
    });

    it("uses the fieldset element", async () => {
        await mount("date-field");
        expect(el().tagName.toLowerCase()).toBe("fieldset");
    });
    it("keeps native date widths and submits the first edit after reset", async () => {
        await mount("date-field");
        const form = document.body.appendChild(document.createElement("form"));
        form.append(el());
        const fields = [...form.querySelectorAll("input")];
        expect(fields.map((field) => field.maxLength)).toEqual([4, 2, 2]);
        for (const [i, field] of fields.entries()) {
            field.name = field.id;
            field.defaultValue = ["2024", "02", "29"][i];
            field.value = "";
        }
        form.reset();
        fields[1].value = "3";
        await tick();
        expect(Object.fromEntries(new FormData(form))).toEqual({
            "date-field-year": "2024",
            "date-field-month": "3",
            "date-field-day": "29",
        });
    });
});
