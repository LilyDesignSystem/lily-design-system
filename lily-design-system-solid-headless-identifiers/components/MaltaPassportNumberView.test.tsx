import { render, screen } from "@solidjs/testing-library";
import { describe, expect, test } from "vitest";

import Subject from "./MaltaPassportNumberView";

describe("MaltaPassportNumberView", () => {
    test("renders with the correct class", () => {
        render(() => (
            <Subject
                label="Malta Passport Number"
                value="test-value"
            />
        ));

        const el = document.querySelector(".malta-passport-number-view") as HTMLElement;
        expect(el).toBeTruthy();
        expect(el.getAttribute("class")).toContain("malta-passport-number-view");
    });

    test("renders the value as text content", () => {
        render(() => (
            <Subject
                label="Malta Passport Number"
                value="test-value"
            />
        ));

        const el = document.querySelector(".malta-passport-number-view") as HTMLElement;
        expect(
            el.textContent?.replace(el.querySelector(".screen-reader-span")?.textContent ?? "", ""),
        ).toBe("test-value");
    });

    test("has aria-label from the label prop", () => {
        render(() => <Subject label="Malta Passport Number" />);

        const el = document.querySelector(".malta-passport-number-view") as HTMLElement;
        expect(el.querySelector(".screen-reader-span")?.textContent).toBe(
            `${"Malta Passport Number"}\u00a0`,
        );
        expect(el.hasAttribute("aria-label")).toBe(false);
    });
});
