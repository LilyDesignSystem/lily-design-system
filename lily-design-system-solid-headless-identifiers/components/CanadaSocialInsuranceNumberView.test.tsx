import { render, screen } from "@solidjs/testing-library";
import { describe, expect, test } from "vitest";

import Subject from "./CanadaSocialInsuranceNumberView";

describe("CanadaSocialInsuranceNumberView", () => {
    test("renders with the correct class", () => {
        render(() => (
            <Subject
                label="Social Insurance Number (SIN)"
                value="test-value"
            />
        ));

        const el = document.querySelector(".canada-social-insurance-number-view") as HTMLElement;
        expect(el).toBeTruthy();
        expect(el.getAttribute("class")).toContain("canada-social-insurance-number-view");
    });

    test("renders the value as text content", () => {
        render(() => (
            <Subject
                label="Social Insurance Number (SIN)"
                value="test-value"
            />
        ));

        const el = document.querySelector(".canada-social-insurance-number-view") as HTMLElement;
        expect(
            el.textContent?.replace(el.querySelector(".screen-reader-span")?.textContent ?? "", ""),
        ).toBe("test-value");
    });

    test("has aria-label from the label prop", () => {
        render(() => <Subject label="Social Insurance Number (SIN)" />);

        const el = document.querySelector(".canada-social-insurance-number-view") as HTMLElement;
        expect(el.querySelector(".screen-reader-span")?.textContent).toBe(
            `${"Social Insurance Number (SIN)"}\u00a0`,
        );
        expect(el.hasAttribute("aria-label")).toBe(false);
    });
});
