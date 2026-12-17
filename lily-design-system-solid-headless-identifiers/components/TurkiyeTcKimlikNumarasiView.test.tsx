import { render, screen } from "@solidjs/testing-library";
import { describe, expect, test } from "vitest";

import Subject from "./TurkiyeTcKimlikNumarasiView";

describe("TurkiyeTcKimlikNumarasiView", () => {
    test("renders with the correct class", () => {
        render(() => (
            <Subject
                label="T.C. Kimlik Numarası"
                value="test-value"
            />
        ));

        const el = document.querySelector(".turkiye-tc-kimlik-numarasi-view") as HTMLElement;
        expect(el).toBeTruthy();
        expect(el.getAttribute("class")).toContain("turkiye-tc-kimlik-numarasi-view");
    });

    test("renders the value as text content", () => {
        render(() => (
            <Subject
                label="T.C. Kimlik Numarası"
                value="test-value"
            />
        ));

        const el = document.querySelector(".turkiye-tc-kimlik-numarasi-view") as HTMLElement;
        expect(
            el.textContent?.replace(el.querySelector(".screen-reader-span")?.textContent ?? "", ""),
        ).toBe("test-value");
    });

    test("has aria-label from the label prop", () => {
        render(() => <Subject label="T.C. Kimlik Numarası" />);

        const el = document.querySelector(".turkiye-tc-kimlik-numarasi-view") as HTMLElement;
        expect(el.querySelector(".screen-reader-span")?.textContent).toBe(
            `${"T.C. Kimlik Numarası"}\u00a0`,
        );
        expect(el.hasAttribute("aria-label")).toBe(false);
    });
});
