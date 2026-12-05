import { render } from "@testing-library/svelte";
import { createRawSnippet } from "svelte";
import { describe, expect, test } from "vitest";
import DrillButton from "./DrillButton.svelte";

const children = createRawSnippet(() => ({ render: () => "<span>Words</span>" }));

describe("DrillButton", () => {
    test("renders its element, base class, class hook and rest props", () => {
        const { container } = render(DrillButton, {
            props: { ...{}, class: "extra", "data-test": "x", children },
        });
        const el = container.querySelector("button.drill-button")!;
        expect(el.getAttribute("type")).toBe("button");
        expect(el.classList.contains("extra")).toBe(true);
        expect(el.getAttribute("data-test")).toBe("x");
        expect(el.textContent!.trim()).toBe("Words");
    });
});
