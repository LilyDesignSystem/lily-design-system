import { render, screen } from "@solidjs/testing-library";
import { describe, expect, test } from "vitest";

import Subject from "./InsetText";

describe("InsetText", () => {
    test("renders with note role", () => {
        render(() => <Subject>Important</Subject>);
        expect(screen.getByRole("note")).toBeTruthy();
    });

    test("renders children", () => {
        render(() => <Subject>8 weeks to process</Subject>);
        expect(screen.getByRole("note").textContent).toContain("8 weeks to process");
    });

    test("passes through attributes", () => {
        render(() => <Subject data-testid="it">C</Subject>);
        expect(screen.getByTestId("it")).toBeTruthy();
    });

    // The note role can be replaced or removed (tasks.md P85-T26).
    test("a role prop replaces the note role, and role={undefined} removes it", () => {
        const region = render(() => (
            <Subject
                role="region"
                aria-label="Aside"
            >
                x
            </Subject>
        ));
        expect(region.container.querySelector(".inset-text")!.getAttribute("role")).toBe("region");
        const none = render(() => <Subject role={undefined}>Static aside</Subject>);
        expect(none.container.querySelector(".inset-text")!.hasAttribute("role")).toBe(false);
    });
});
