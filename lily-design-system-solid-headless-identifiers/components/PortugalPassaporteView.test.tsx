import { render, screen } from "@solidjs/testing-library";
import { describe, expect, test } from "vitest";

import Subject from "./PortugalPassaporteView";

describe("PortugalPassaporteView", () => {
    test("renders with the correct class", () => {
        render(() => (
            <Subject
                label="Portuguese Passport"
                value="test-value"
            />
        ));

        const el = document.querySelector(".portugal-passaporte-view") as HTMLElement;
        expect(el).toBeTruthy();
        expect(el.getAttribute("class")).toContain("portugal-passaporte-view");
    });

    test("renders the value as text content", () => {
        render(() => (
            <Subject
                label="Portuguese Passport"
                value="test-value"
            />
        ));

        const el = document.querySelector(".portugal-passaporte-view") as HTMLElement;
        expect(
            el.textContent?.replace(el.querySelector(".screen-reader-span")?.textContent ?? "", ""),
        ).toBe("test-value");
    });

    test("has aria-label from the label prop", () => {
        render(() => <Subject label="Portuguese Passport" />);

        const el = document.querySelector(".portugal-passaporte-view") as HTMLElement;
        expect(el.querySelector(".screen-reader-span")?.textContent).toBe(
            `${"Portuguese Passport"}\u00a0`,
        );
        expect(el.hasAttribute("aria-label")).toBe(false);
    });
});
