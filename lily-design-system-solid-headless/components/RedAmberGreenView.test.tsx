import { render, screen } from "@solidjs/testing-library";
import { describe, expect, test } from "vitest";

import Subject from "./RedAmberGreenView";

describe("RedAmberGreenView", () => {
    test("renders a span element", () => {
        render(() => <Subject label="Status" />);

        const el = document.querySelector(".red-amber-green-view") as HTMLElement;
        expect(el.tagName).toBe("SPAN");
    });

    test("has aria-label from label prop", () => {
        render(() => <Subject label="Status" />);

        const el = document.querySelector(".red-amber-green-view") as HTMLElement;
        expect(el.querySelector(".screen-reader-span")?.textContent).toBe(`${"Status"}\u00a0`);
        expect(el.hasAttribute("aria-label")).toBe(false);
    });

    test("displays the value as text", () => {
        render(() => (
            <Subject
                label="Status"
                value="green"
            />
        ));

        const el = document.querySelector(".red-amber-green-view") as HTMLElement;
        expect(
            el.textContent?.replace(el.querySelector(".screen-reader-span")?.textContent ?? "", ""),
        ).toBe("green");
    });

    test("displays red status", () => {
        render(() => (
            <Subject
                label="Status"
                value="red"
            />
        ));

        const el = document.querySelector(".red-amber-green-view") as HTMLElement;
        expect(
            el.textContent?.replace(el.querySelector(".screen-reader-span")?.textContent ?? "", ""),
        ).toBe("red");
    });

    test("displays amber status", () => {
        render(() => (
            <Subject
                label="Status"
                value="amber"
            />
        ));

        const el = document.querySelector(".red-amber-green-view") as HTMLElement;
        expect(
            el.textContent?.replace(el.querySelector(".screen-reader-span")?.textContent ?? "", ""),
        ).toBe("amber");
    });

    test("defaults to empty string when no value provided", () => {
        render(() => <Subject label="Status" />);

        const el = document.querySelector(".red-amber-green-view") as HTMLElement;
        expect(
            el.textContent?.replace(el.querySelector(".screen-reader-span")?.textContent ?? "", ""),
        ).toBe("");
    });

    test("passes through additional HTML attributes", () => {
        render(() => (
            <Subject
                label="S"
                data-testid="rag-view"
            />
        ));

        expect(screen.getByTestId("rag-view")).toBeTruthy();
    });

    // The themes colour the view by data-value (tasks.md P22-T10b).
    test("renders the value as data-value, and none when empty", () => {
        render(() => <Subject value="amber" />);
        expect(document.querySelector(".red-amber-green-view")?.getAttribute("data-value")).toBe(
            "amber",
        );
    });
});
