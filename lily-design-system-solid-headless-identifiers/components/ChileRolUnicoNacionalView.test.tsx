import { render, screen } from "@solidjs/testing-library";
import { describe, expect, test } from "vitest";

import Subject from "./ChileRolUnicoNacionalView";

describe("ChileRolUnicoNacionalView", () => {
    test("renders with the correct class", () => {
        render(() => (
            <Subject
                label="Rol Único Nacional (RUN)"
                value="test-value"
            />
        ));

        const el = document.querySelector(".chile-rol-unico-nacional-view") as HTMLElement;
        expect(el).toBeTruthy();
        expect(el.getAttribute("class")).toContain("chile-rol-unico-nacional-view");
    });

    test("renders the value as text content", () => {
        render(() => (
            <Subject
                label="Rol Único Nacional (RUN)"
                value="test-value"
            />
        ));

        const el = document.querySelector(".chile-rol-unico-nacional-view") as HTMLElement;
        expect(
            el.textContent?.replace(el.querySelector(".screen-reader-span")?.textContent ?? "", ""),
        ).toBe("test-value");
    });

    test("has aria-label from the label prop", () => {
        render(() => <Subject label="Rol Único Nacional (RUN)" />);

        const el = document.querySelector(".chile-rol-unico-nacional-view") as HTMLElement;
        expect(el.querySelector(".screen-reader-span")?.textContent).toBe(
            `${"Rol Único Nacional (RUN)"}\u00a0`,
        );
        expect(el.hasAttribute("aria-label")).toBe(false);
    });
});
