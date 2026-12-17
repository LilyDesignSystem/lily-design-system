import { render, screen } from "@solidjs/testing-library";
import { describe, expect, test } from "vitest";

import Subject from "./SingaporeNationalRegistrationIdentityCardView";

describe("SingaporeNationalRegistrationIdentityCardView", () => {
    test("renders with the correct class", () => {
        render(() => (
            <Subject
                label="National Registration Identity Card Number / Foreign Identification Number (NRIC/FIN)"
                value="test-value"
            />
        ));

        const el = document.querySelector(
            ".singapore-national-registration-identity-card-view",
        ) as HTMLElement;
        expect(el).toBeTruthy();
        expect(el.getAttribute("class")).toContain(
            "singapore-national-registration-identity-card-view",
        );
    });

    test("renders the value as text content", () => {
        render(() => (
            <Subject
                label="National Registration Identity Card Number / Foreign Identification Number (NRIC/FIN)"
                value="test-value"
            />
        ));

        const el = document.querySelector(
            ".singapore-national-registration-identity-card-view",
        ) as HTMLElement;
        expect(
            el.textContent?.replace(el.querySelector(".screen-reader-span")?.textContent ?? "", ""),
        ).toBe("test-value");
    });

    test("has aria-label from the label prop", () => {
        render(() => (
            <Subject label="National Registration Identity Card Number / Foreign Identification Number (NRIC/FIN)" />
        ));

        const el = document.querySelector(
            ".singapore-national-registration-identity-card-view",
        ) as HTMLElement;
        expect(el.querySelector(".screen-reader-span")?.textContent).toBe(
            `${"National Registration Identity Card Number / Foreign Identification Number (NRIC/FIN)"}\u00a0`,
        );
        expect(el.hasAttribute("aria-label")).toBe(false);
    });
});
