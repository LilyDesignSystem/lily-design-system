import { render, screen } from "@solidjs/testing-library";
import { describe, expect, test } from "vitest";

import Subject from "./SchweizAhvNummerView";

describe("SchweizAhvNummerView", () => {
    test("renders with the correct class", () => {
        render(() => (
            <Subject
                label="AHV-Nummer / Numéro AVS"
                value="test-value"
            />
        ));

        const el = document.querySelector(".schweiz-ahv-nummer-view") as HTMLElement;
        expect(el).toBeTruthy();
        expect(el.getAttribute("class")).toContain("schweiz-ahv-nummer-view");
    });

    test("renders the value as text content", () => {
        render(() => (
            <Subject
                label="AHV-Nummer / Numéro AVS"
                value="test-value"
            />
        ));

        const el = document.querySelector(".schweiz-ahv-nummer-view") as HTMLElement;
        expect(
            el.textContent?.replace(el.querySelector(".screen-reader-span")?.textContent ?? "", ""),
        ).toBe("test-value");
    });

    test("has aria-label from the label prop", () => {
        render(() => <Subject label="AHV-Nummer / Numéro AVS" />);

        const el = document.querySelector(".schweiz-ahv-nummer-view") as HTMLElement;
        expect(el.querySelector(".screen-reader-span")?.textContent).toBe(
            `${"AHV-Nummer / Numéro AVS"}\u00a0`,
        );
        expect(el.hasAttribute("aria-label")).toBe(false);
    });
});
