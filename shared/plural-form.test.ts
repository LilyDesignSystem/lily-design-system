import { describe, expect, it } from "vitest";
import { pluralCategoriesOf } from "./label-pack.js";
import { pluralForm } from "./plural-form.js";

const forms = { "=0": "none", one: "1", two: "2", few: "3", many: "6", other: "n" };

describe("pluralForm", () => {
    it("is a string as it is, whatever the count", () => {
        expect(pluralForm("Cards: {count}", 1, undefined)).toBe("Cards: {count}");
    });
    it("is the exact form, then the language's, then other", () => {
        const welsh = pluralCategoriesOf("cy-001");
        expect([0, 1, 2, 3, 6, 4, 202, 1_000_000].map((n) => pluralForm(forms, n, welsh))).toEqual([
            "none",
            "1",
            "2",
            "3",
            "6",
            "n",
            "n",
            "n",
        ]);
        expect(pluralForm({ one: "1", other: "n" }, 2, welsh)).toBe("n");
        expect(
            pluralForm({ one: "1", many: "m", other: "n" }, 1_000_000, pluralCategoriesOf("fr")),
        ).toBe("m");
    });
    it("is other with no count or no table", () => {
        expect(pluralForm(forms, undefined, pluralCategoriesOf("cy"))).toBe("n");
        expect(pluralForm(forms, 1, undefined)).toBe("n");
        expect(pluralForm(forms, 1, "9".repeat(201))).toBe("n");
        expect(pluralForm({}, 1, undefined)).toBe("");
        expect(pluralForm({}, undefined, undefined)).toBe("");
    });
});
