// @vitest-environment jsdom
import { expect, test } from "vitest";
import { ratingDescription, restoreRating } from "./rating-scale";

test("only the applicable nonblank anchors describe each step", () => {
    expect(ratingDescription("a", true, true, "低", "高")).toBe("a-min a-max");
    expect(ratingDescription("a", true, true, "低", "\u3000")).toBe("a-min");
    expect(ratingDescription("a", true, true, undefined, "高")).toBe("a-max");
    expect(ratingDescription("a", true, true)).toBeUndefined();
    expect(ratingDescription("a", false, false, "低", "高")).toBeUndefined();
});

test("restore zero and clear a missing score without changing other fields or defaults", () => {
    const root = document.createElement("fieldset");
    root.innerHTML =
        '<input type="radio" checked><label class="numeric-rating-scale-picker-option"><input type="radio" value="0"></label><label class="numeric-rating-scale-picker-option"><input type="radio" value="1" checked></label>';
    const inputs = Array.from(root.querySelectorAll("input"));
    restoreRating(null, "0");
    restoreRating(root, "0");
    expect(inputs.map((input) => input.checked)).toEqual([true, true, false]);
    restoreRating(root, "3");
    expect(inputs.map((input) => input.checked)).toEqual([true, false, false]);
    expect(inputs.map((input) => input.defaultChecked)).toEqual([true, false, true]);
});
