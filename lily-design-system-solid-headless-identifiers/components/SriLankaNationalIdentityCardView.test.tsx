import { render, screen } from "@solidjs/testing-library";
import { describe, expect, test } from "vitest";

import Subject from "./SriLankaNationalIdentityCardView";

describe("SriLankaNationalIdentityCardView", () => {
    test("renders with the correct class", () => {
        render(() => (
            <Subject
                label="National Identity Card (NIC) number"
                value="test-value"
            />
        ));

        const el = document.querySelector(".sri-lanka-national-identity-card-view") as HTMLElement;
        expect(el).toBeTruthy();
        expect(el.getAttribute("class")).toContain("sri-lanka-national-identity-card-view");
    });

    test("renders the value as text content", () => {
        render(() => (
            <Subject
                label="National Identity Card (NIC) number"
                value="test-value"
            />
        ));

        const el = document.querySelector(".sri-lanka-national-identity-card-view") as HTMLElement;
        expect(
            el.textContent?.replace(el.querySelector(".screen-reader-span")?.textContent ?? "", ""),
        ).toBe("test-value");
    });

    test("has aria-label from the label prop", () => {
        render(() => <Subject label="National Identity Card (NIC) number" />);

        const el = document.querySelector(".sri-lanka-national-identity-card-view") as HTMLElement;
        expect(el.querySelector(".screen-reader-span")?.textContent).toBe(
            `${"National Identity Card (NIC) number"}\u00a0`,
        );
        expect(el.hasAttribute("aria-label")).toBe(false);
    });
});
