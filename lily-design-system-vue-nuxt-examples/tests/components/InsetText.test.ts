import { render, screen } from "@testing-library/vue";
import { describe, expect, test } from "vitest";

import Subject from "../../components/InsetText.vue";

describe("InsetText", () => {
    test("renders with note role", () => {
        render(Subject, { slots: { default: "Important" } });
        expect(screen.getByRole("note")).toBeTruthy();
    });

    test("renders children", () => {
        render(Subject, { slots: { default: "8 weeks to process" } });
        expect(screen.getByRole("note").textContent).toContain("8 weeks to process");
    });

    test("passes through attributes", () => {
        render(Subject, { props: { "data-testid": "it" }, slots: { default: "C" } });
        expect(screen.getByTestId("it")).toBeTruthy();
    });

    // The note role can be replaced or removed (tasks.md P85-T26).
    test('a role attribute replaces the note role, and :role="undefined" removes it', () => {
        const region = render(Subject, { attrs: { role: "region", "aria-label": "Aside" } });
        expect(region.container.querySelector(".inset-text")!.getAttribute("role")).toBe("region");
        const none = render(Subject, { attrs: { role: undefined } });
        expect(none.container.querySelector(".inset-text")!.hasAttribute("role")).toBe(false);
    });
});
