// @vitest-environment jsdom
import { expect, test } from "vitest";
import { attachQuantityInput } from "./quantity-limits";

test("incomplete markup and a single fixed unit keep the original limits", () => {
    const root = document.createElement("div");
    attachQuantityInput(root)();
    root.innerHTML =
        '<input class="quantity-input-div-magnitude" max="10"><span class="quantity-input-div-unit">kg</span>';
    attachQuantityInput(root)();
    expect(root.querySelector("input")!.max).toBe("10");
});

test("limits track options and reset with the current owner until cleanup", async () => {
    const root = document.createElement("div");
    root.innerHTML =
        '<form><input class="quantity-input-div-magnitude" type="number" value="350.5"><select class="quantity-input-div-unit"><option data-max="300" data-step="0.1">kg</option><option data-max="660">lb</option></select></form>';
    const stop = attachQuantityInput(root);
    const amount = root.querySelector("input")!;
    const unit = root.querySelector("select")!;
    expect(amount.validity.rangeOverflow).toBe(true);
    unit.value = "lb";
    unit.dispatchEvent(new Event("input"));
    expect([amount.max, amount.step]).toEqual(["660", ""]);
    unit.options[1].dataset.max = "0";
    await Promise.resolve();
    expect(amount.max).toBe("0");
    unit.selectedIndex = -1;
    unit.dispatchEvent(new Event("change"));
    expect(amount.max).toBe("");
    root.querySelector("form")!.reset();
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect([amount.value, amount.max, amount.step]).toEqual(["350.5", "300", "0.1"]);
    stop();
    unit.value = "lb";
    unit.dispatchEvent(new Event("change"));
    unit.options[1].dataset.max = "22";
    await Promise.resolve();
    expect(amount.max).toBe("300");
});
