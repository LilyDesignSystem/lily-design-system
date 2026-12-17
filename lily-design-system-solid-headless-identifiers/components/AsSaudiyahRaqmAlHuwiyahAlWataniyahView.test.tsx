import { render, screen } from "@solidjs/testing-library";
import { describe, expect, test } from "vitest";

import Subject from "./AsSaudiyahRaqmAlHuwiyahAlWataniyahView";

describe("AsSaudiyahRaqmAlHuwiyahAlWataniyahView", () => {
    test("renders with the correct class", () => {
        render(() => (
            <Subject
                label="National Identification Number"
                value="test-value"
            />
        ));

        const el = document.querySelector(
            ".as-saudiyah-raqm-al-huwiyah-al-wataniyah-view",
        ) as HTMLElement;
        expect(el).toBeTruthy();
        expect(el.getAttribute("class")).toContain("as-saudiyah-raqm-al-huwiyah-al-wataniyah-view");
    });

    test("renders the value as text content", () => {
        render(() => (
            <Subject
                label="National Identification Number"
                value="test-value"
            />
        ));

        const el = document.querySelector(
            ".as-saudiyah-raqm-al-huwiyah-al-wataniyah-view",
        ) as HTMLElement;
        expect(
            el.textContent?.replace(el.querySelector(".screen-reader-span")?.textContent ?? "", ""),
        ).toBe("test-value");
    });

    test("has aria-label from the label prop", () => {
        render(() => <Subject label="National Identification Number" />);

        const el = document.querySelector(
            ".as-saudiyah-raqm-al-huwiyah-al-wataniyah-view",
        ) as HTMLElement;
        expect(el.querySelector(".screen-reader-span")?.textContent).toBe(
            `${"National Identification Number"}\u00a0`,
        );
        expect(el.hasAttribute("aria-label")).toBe(false);
    });
});
