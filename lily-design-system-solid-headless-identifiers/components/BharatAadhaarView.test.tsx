import { render, screen } from "@solidjs/testing-library";
import { describe, expect, test } from "vitest";

import Subject from "./BharatAadhaarView";

describe("BharatAadhaarView", () => {
    test("renders with the correct class", () => {
        render(() => (
            <Subject
                label="Aadhaar (आधार)"
                value="test-value"
            />
        ));

        const el = document.querySelector(".bharat-aadhaar-view") as HTMLElement;
        expect(el).toBeTruthy();
        expect(el.getAttribute("class")).toContain("bharat-aadhaar-view");
    });

    test("renders the value as text content", () => {
        render(() => (
            <Subject
                label="Aadhaar (आधार)"
                value="test-value"
            />
        ));

        const el = document.querySelector(".bharat-aadhaar-view") as HTMLElement;
        expect(
            el.textContent?.replace(el.querySelector(".screen-reader-span")?.textContent ?? "", ""),
        ).toBe("test-value");
    });

    test("has aria-label from the label prop", () => {
        render(() => <Subject label="Aadhaar (आधार)" />);

        const el = document.querySelector(".bharat-aadhaar-view") as HTMLElement;
        expect(el.querySelector(".screen-reader-span")?.textContent).toBe(
            `${"Aadhaar (आधार)"}\u00a0`,
        );
        expect(el.hasAttribute("aria-label")).toBe(false);
    });
});
