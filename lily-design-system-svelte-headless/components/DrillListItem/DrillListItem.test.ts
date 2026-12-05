import { render } from "@testing-library/svelte";
import { createRawSnippet } from "svelte";
import { describe, expect, test } from "vitest";
import DrillListItem from "./DrillListItem.svelte";

const children = createRawSnippet(() => ({ render: () => "<span>Words</span>" }));

describe("DrillListItem", () => {
    test("renders its element, base class, class hook and rest props", () => {
        const { container } = render(DrillListItem, {
            props: { ...{ value: "electronics" }, class: "extra", "data-test": "x", children },
        });
        const el = container.querySelector("li.drill-list-item")!;
        expect(el.getAttribute("data-value")).toBe("electronics");
        expect(el.classList.contains("extra")).toBe(true);
        expect(el.getAttribute("data-test")).toBe("x");
        expect(el.textContent!.trim()).toBe("Words");
    });
});
