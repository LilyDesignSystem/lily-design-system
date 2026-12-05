import { render } from "@testing-library/vue";
import { describe, expect, test } from "vitest";

import Subject from "./DrillListItem.vue";

describe("DrillListItem", () => {
    test("renders its element with the base class, class hook and attributes", () => {
        const { container } = render(Subject, {
            attrs: { class: "extra", "data-test": "x" },
            slots: { default: "Words" },
        });
        const el = container.querySelector("li.drill-list-item")!;
        expect(el.classList.contains("extra")).toBe(true);
        expect(el.getAttribute("data-test")).toBe("x");
        expect(el.textContent).toBe("Words");
    });
});
