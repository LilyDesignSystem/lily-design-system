import { render, screen } from "@solidjs/testing-library";
import { describe, expect, test } from "vitest";

import Subject from "./SuomiHenkilotunnusView";

describe("SuomiHenkilotunnusView", () => {
    test("renders with the correct class", () => {
        render(() => (
            <Subject
                label="Personal Identity Code"
                value="test-value"
            />
        ));

        const el = document.querySelector(".suomi-henkilotunnus-view") as HTMLElement;
        expect(el).toBeTruthy();
        expect(el.getAttribute("class")).toContain("suomi-henkilotunnus-view");
    });

    test("renders the value as text content", () => {
        render(() => (
            <Subject
                label="Personal Identity Code"
                value="test-value"
            />
        ));

        const el = document.querySelector(".suomi-henkilotunnus-view") as HTMLElement;
        expect(
            el.textContent?.replace(el.querySelector(".screen-reader-span")?.textContent ?? "", ""),
        ).toBe("test-value");
    });

    test("has aria-label from the label prop", () => {
        render(() => <Subject label="Personal Identity Code" />);

        const el = document.querySelector(".suomi-henkilotunnus-view") as HTMLElement;
        expect(el.querySelector(".screen-reader-span")?.textContent).toBe(
            `${"Personal Identity Code"}\u00a0`,
        );
        expect(el.hasAttribute("aria-label")).toBe(false);
    });
});
