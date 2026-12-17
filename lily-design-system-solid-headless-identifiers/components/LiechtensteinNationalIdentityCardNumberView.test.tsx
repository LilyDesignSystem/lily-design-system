import { render, screen } from "@solidjs/testing-library";
import { describe, expect, test } from "vitest";

import Subject from "./LiechtensteinNationalIdentityCardNumberView";

describe("LiechtensteinNationalIdentityCardNumberView", () => {
    test("renders with the correct class", () => {
        render(() => (
            <Subject
                label="Liechtenstein National Identity Card Number"
                value="test-value"
            />
        ));

        const el = document.querySelector(
            ".liechtenstein-national-identity-card-number-view",
        ) as HTMLElement;
        expect(el).toBeTruthy();
        expect(el.getAttribute("class")).toContain(
            "liechtenstein-national-identity-card-number-view",
        );
    });

    test("renders the value as text content", () => {
        render(() => (
            <Subject
                label="Liechtenstein National Identity Card Number"
                value="test-value"
            />
        ));

        const el = document.querySelector(
            ".liechtenstein-national-identity-card-number-view",
        ) as HTMLElement;
        expect(
            el.textContent?.replace(el.querySelector(".screen-reader-span")?.textContent ?? "", ""),
        ).toBe("test-value");
    });

    test("has aria-label from the label prop", () => {
        render(() => <Subject label="Liechtenstein National Identity Card Number" />);

        const el = document.querySelector(
            ".liechtenstein-national-identity-card-number-view",
        ) as HTMLElement;
        expect(el.querySelector(".screen-reader-span")?.textContent).toBe(
            `${"Liechtenstein National Identity Card Number"}\u00a0`,
        );
        expect(el.hasAttribute("aria-label")).toBe(false);
    });
});
