import { render } from "./test-utils";
import { describe, expect, test } from "vitest";

import Subject from "./DrillListItem";

describe("DrillListItem", () => {
    test("renders its element with the base class, class hook and rest props", () => {
        const { container } = render(() => (
            <Subject
                class="extra"
                data-test="x"
            >
                Words
            </Subject>
        ));
        const el = container.querySelector("li.drill-list-item")!;
        expect(el.classList.contains("extra")).toBe(true);
        expect(el.getAttribute("data-test")).toBe("x");
        expect(el.textContent).toBe("Words");
    });
});
