import { render } from "@testing-library/react";
import { describe, expect, test } from "vitest";

import Subject from "./DrillList";

describe("DrillList", () => {
    test("renders its element with the base class, class hook and rest props", () => {
        const { container } = render(
            <Subject
                className="extra"
                data-test="x"
            >
                Words
            </Subject>,
        );
        const el = container.querySelector("ol.drill-list")!;
        expect(el.classList.contains("extra")).toBe(true);
        expect(el.getAttribute("data-test")).toBe("x");
        expect(el.textContent).toBe("Words");
    });
});
