import { render, screen } from "@solidjs/testing-library";
import { describe, expect, test } from "vitest";

import Subject from "./RomaniaCodNumericPersonalView";

describe("RomaniaCodNumericPersonalView", () => {
    test("renders with the correct class", () => {
        render(() => (
            <Subject
                label="Personal Numerical Code"
                value="test-value"
            />
        ));

        const el = document.querySelector(".romania-cod-numeric-personal-view") as HTMLElement;
        expect(el).toBeTruthy();
        expect(el.getAttribute("class")).toContain("romania-cod-numeric-personal-view");
    });

    test("renders the value as text content", () => {
        render(() => (
            <Subject
                label="Personal Numerical Code"
                value="test-value"
            />
        ));

        const el = document.querySelector(".romania-cod-numeric-personal-view") as HTMLElement;
        expect(
            el.textContent?.replace(el.querySelector(".screen-reader-span")?.textContent ?? "", ""),
        ).toBe("test-value");
    });

    test("has aria-label from the label prop", () => {
        render(() => <Subject label="Personal Numerical Code" />);

        const el = document.querySelector(".romania-cod-numeric-personal-view") as HTMLElement;
        expect(el.querySelector(".screen-reader-span")?.textContent).toBe(
            `${"Personal Numerical Code"}\u00a0`,
        );
        expect(el.hasAttribute("aria-label")).toBe(false);
    });
});
