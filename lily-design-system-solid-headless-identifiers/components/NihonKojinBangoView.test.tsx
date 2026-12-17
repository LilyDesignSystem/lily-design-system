import { render, screen } from "@solidjs/testing-library";
import { describe, expect, test } from "vitest";

import Subject from "./NihonKojinBangoView";

describe("NihonKojinBangoView", () => {
    test("renders with the correct class", () => {
        render(() => (
            <Subject
                label="Individual Number / My Number (マイナンバー)"
                value="test-value"
            />
        ));

        const el = document.querySelector(".nihon-kojin-bango-view") as HTMLElement;
        expect(el).toBeTruthy();
        expect(el.getAttribute("class")).toContain("nihon-kojin-bango-view");
    });

    test("renders the value as text content", () => {
        render(() => (
            <Subject
                label="Individual Number / My Number (マイナンバー)"
                value="test-value"
            />
        ));

        const el = document.querySelector(".nihon-kojin-bango-view") as HTMLElement;
        expect(
            el.textContent?.replace(el.querySelector(".screen-reader-span")?.textContent ?? "", ""),
        ).toBe("test-value");
    });

    test("has aria-label from the label prop", () => {
        render(() => <Subject label="Individual Number / My Number (マイナンバー)" />);

        const el = document.querySelector(".nihon-kojin-bango-view") as HTMLElement;
        expect(el.querySelector(".screen-reader-span")?.textContent).toBe(
            `${"Individual Number / My Number (マイナンバー)"}\u00a0`,
        );
        expect(el.hasAttribute("aria-label")).toBe(false);
    });
});
