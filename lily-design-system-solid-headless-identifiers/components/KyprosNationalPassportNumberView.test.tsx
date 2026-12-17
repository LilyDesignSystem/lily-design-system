import { render, screen } from "@solidjs/testing-library";
import { describe, expect, test } from "vitest";

import Subject from "./KyprosNationalPassportNumberView";

describe("KyprosNationalPassportNumberView", () => {
    test("renders with the correct class", () => {
        render(() => (
            <Subject
                label="National Passport Number"
                value="test-value"
            />
        ));

        const el = document.querySelector(".kypros-national-passport-number-view") as HTMLElement;
        expect(el).toBeTruthy();
        expect(el.getAttribute("class")).toContain("kypros-national-passport-number-view");
    });

    test("renders the value as text content", () => {
        render(() => (
            <Subject
                label="National Passport Number"
                value="test-value"
            />
        ));

        const el = document.querySelector(".kypros-national-passport-number-view") as HTMLElement;
        expect(
            el.textContent?.replace(el.querySelector(".screen-reader-span")?.textContent ?? "", ""),
        ).toBe("test-value");
    });

    test("has aria-label from the label prop", () => {
        render(() => <Subject label="National Passport Number" />);

        const el = document.querySelector(".kypros-national-passport-number-view") as HTMLElement;
        expect(el.querySelector(".screen-reader-span")?.textContent).toBe(
            `${"National Passport Number"}\u00a0`,
        );
        expect(el.hasAttribute("aria-label")).toBe(false);
    });
});
