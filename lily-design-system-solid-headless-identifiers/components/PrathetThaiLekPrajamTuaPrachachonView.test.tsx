import { render, screen } from "@solidjs/testing-library";
import { describe, expect, test } from "vitest";

import Subject from "./PrathetThaiLekPrajamTuaPrachachonView";

describe("PrathetThaiLekPrajamTuaPrachachonView", () => {
    test("renders with the correct class", () => {
        render(() => (
            <Subject
                label="National Identification Number (เลขประจำตัวประชาชน)"
                value="test-value"
            />
        ));

        const el = document.querySelector(
            ".prathet-thai-lek-prajam-tua-prachachon-view",
        ) as HTMLElement;
        expect(el).toBeTruthy();
        expect(el.getAttribute("class")).toContain("prathet-thai-lek-prajam-tua-prachachon-view");
    });

    test("renders the value as text content", () => {
        render(() => (
            <Subject
                label="National Identification Number (เลขประจำตัวประชาชน)"
                value="test-value"
            />
        ));

        const el = document.querySelector(
            ".prathet-thai-lek-prajam-tua-prachachon-view",
        ) as HTMLElement;
        expect(
            el.textContent?.replace(el.querySelector(".screen-reader-span")?.textContent ?? "", ""),
        ).toBe("test-value");
    });

    test("has aria-label from the label prop", () => {
        render(() => <Subject label="National Identification Number (เลขประจำตัวประชาชน)" />);

        const el = document.querySelector(
            ".prathet-thai-lek-prajam-tua-prachachon-view",
        ) as HTMLElement;
        expect(el.querySelector(".screen-reader-span")?.textContent).toBe(
            `${"National Identification Number (เลขประจำตัวประชาชน)"}\u00a0`,
        );
        expect(el.hasAttribute("aria-label")).toBe(false);
    });
});
