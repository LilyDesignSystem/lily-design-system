import { render, screen } from "@testing-library/svelte";
import { createRawSnippet } from "svelte";
import { describe, expect, test } from "vitest";
import Loading from "./Loading.svelte";

describe("Loading", () => {
    test("renders with content", () => {
        render(Loading, { props: { label: "Test" } as any });
        const el = screen.getByLabelText("Test");
        expect(el).toBeTruthy();
        expect(el.getAttribute("class")).toContain("loading");
    });

    test("has role=status with a label", () => {
        const { container } = render(Loading, { props: { label: "Story" } as any });
        const root = container.querySelector(".loading")!;
        expect(root.getAttribute("role")).toBe("status");
        expect(root.getAttribute("aria-label")).toBe("Story");
        expect(root.getAttribute("aria-live")).toBe("polite");
    });

    test("P92-T3 one status region holds the words, and the moving shape is decoration", () => {
        const children = createRawSnippet(() => ({
            render: () =>
                '<p><svg aria-hidden="true" class="spinner"></svg><span>Loading your appointments</span></p>',
        }));
        const { container } = render(Loading, { props: { label: "Appointments", children } });
        const regions = container.querySelectorAll('[role="status"], [aria-live]');
        expect(regions).toHaveLength(1);
        expect(regions[0].textContent).toBe("Loading your appointments");
        expect(screen.getAllByRole("status")).toEqual([...regions]);
    });

    test("P92-T3 no label is made up when none is given", () => {
        const { container } = render(Loading, { props: {} as any });
        expect(container.querySelector(".loading")!.hasAttribute("aria-label")).toBe(false);
    });
});
