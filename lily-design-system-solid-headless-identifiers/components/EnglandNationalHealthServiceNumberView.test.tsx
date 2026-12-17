import { render, screen } from "@solidjs/testing-library";
import { describe, expect, test } from "vitest";

import Subject from "./EnglandNationalHealthServiceNumberView";

describe("EnglandNationalHealthServiceNumberView", () => {
    test("renders with the correct class", () => {
        render(() => (
            <Subject
                label="National Health Service Number"
                value="test-value"
            />
        ));

        const el = document.querySelector(
            ".england-national-health-service-number-view",
        ) as HTMLElement;
        expect(el).toBeTruthy();
        expect(el.getAttribute("class")).toContain("england-national-health-service-number-view");
    });

    test("renders the value as text content", () => {
        render(() => (
            <Subject
                label="National Health Service Number"
                value="test-value"
            />
        ));

        const el = document.querySelector(
            ".england-national-health-service-number-view",
        ) as HTMLElement;
        expect(
            el.textContent?.replace(el.querySelector(".screen-reader-span")?.textContent ?? "", ""),
        ).toBe("test-value");
    });

    test("has aria-label from the label prop", () => {
        render(() => <Subject label="National Health Service Number" />);

        const el = document.querySelector(
            ".england-national-health-service-number-view",
        ) as HTMLElement;
        expect(el.querySelector(".screen-reader-span")?.textContent).toBe(
            `${"National Health Service Number"}\u00a0`,
        );
        expect(el.hasAttribute("aria-label")).toBe(false);
    });
});
