// @vitest-environment jsdom
import { expect, test } from "vitest";
import { acceptQuantityEdit } from "./quantity-edit";

test("a fieldset lock also blocks a delayed edit to the magnitude", () => {
    const group = document.createElement("fieldset");
    const amount = group.appendChild(document.createElement("input"));
    amount.value = "41";
    expect(acceptQuantityEdit(amount, "0")).toBe(true);
    expect(amount.value).toBe("41");
    group.disabled = true;
    expect(acceptQuantityEdit(amount, "0")).toBe(false);
    expect(amount.value).toBe("0");
});

test("a missing choice differs from an option with an empty value", () => {
    const unit = document.createElement("select");
    unit.add(new Option("none", ""));
    unit.add(new Option("kilograms", "kg"));
    expect(acceptQuantityEdit(unit, "kg")).toBe(true);
    expect(unit.value).toBe("");
    unit.value = "removed";
    expect(acceptQuantityEdit(unit, "kg")).toBe(false);
    expect(unit.value).toBe("kg");
});
