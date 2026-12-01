import { render, screen } from "@testing-library/svelte";
import { describe, expect, test } from "vitest";
import CodeBlock from "./CodeBlock.svelte";

describe("CodeBlock", () => {
    test("renders with content", () => {
        render(CodeBlock, { props: { label: "Test" } as any });
        const el = screen.getByLabelText("Test");
        expect(el).toBeTruthy();
        expect(el.getAttribute("class")).toContain("code-block");
    });

    test("omits role when label is not provided", () => {
        const { container } = render(CodeBlock, { props: {} as any });
        expect(container.querySelector(".code-block")?.hasAttribute("role")).toBe(false);
    });
});
