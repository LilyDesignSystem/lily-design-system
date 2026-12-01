import { render, screen } from "@solidjs/testing-library";
import userEvent from "@testing-library/user-event";
import { describe, expect, test } from "vitest";

import Subject from "./TabBar";

const tabs = () => (
    <>
        <button
            role="tab"
            tabindex={0}
        >
            General
        </button>
        <button
            role="tab"
            tabindex={-1}
        >
            Advanced
        </button>
    </>
);

describe("TabBar", () => {
    test("renders a tablist", () => {
        render(() => <Subject label="Settings">{tabs()}</Subject>);
        expect(screen.getByRole("tablist")).toBeTruthy();
    });

    test("has aria-label", () => {
        render(() => <Subject label="Settings">{tabs()}</Subject>);
        expect(screen.getByRole("tablist").getAttribute("aria-label")).toBe("Settings");
    });

    test("renders children", () => {
        render(() => <Subject label="Settings">{tabs()}</Subject>);
        expect(screen.getByText("General")).toBeTruthy();
        expect(screen.getByText("Advanced")).toBeTruthy();
    });

    test("arrow right navigates to next tab", async () => {
        const user = userEvent.setup();
        render(() => <Subject label="Settings">{tabs()}</Subject>);
        const tabEls = screen.getAllByRole("tab");
        tabEls[0].focus();
        await user.keyboard("{ArrowRight}");
        expect(document.activeElement).toBe(tabEls[1]);
    });

    test("passes through attributes", () => {
        render(() => (
            <Subject
                label="S"
                data-testid="tbar"
            >
                {tabs()}
            </Subject>
        ));
        expect(screen.getByTestId("tbar")).toBeTruthy();
    });
});

describe("TabBar — the shared tabs keys (P50-T25)", () => {
    function renderThree(o: { disabledMiddle?: boolean; rtl?: boolean; vertical?: boolean }) {
        render(() => (
            <Subject
                label="Settings"
                style={o.rtl ? "direction: rtl" : undefined}
                aria-orientation={o.vertical ? "vertical" : undefined}
            >
                <button
                    role="tab"
                    tabindex={0}
                >
                    One
                </button>
                <button
                    role="tab"
                    tabindex={-1}
                    disabled={Boolean(o.disabledMiddle)}
                >
                    Two
                </button>
                <button
                    role="tab"
                    tabindex={-1}
                >
                    Three
                </button>
            </Subject>
        ));
    }

    // tasks.md P50-T25: the shared tabs keys.
    const key = (el: Element, k: string) =>
        el.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true, cancelable: true }));
    const tabs = () => Array.from(document.querySelectorAll<HTMLElement>('[role="tab"]'));

    test("arrows wrap, Home and End jump, and a disabled tab is passed over", async () => {
        renderThree({ disabledMiddle: true });
        const [one, , three] = tabs();
        one.focus();
        key(one, "ArrowRight");
        expect(document.activeElement).toBe(three);
        key(three, "ArrowRight");
        expect(document.activeElement).toBe(one);
        key(one, "End");
        expect(document.activeElement).toBe(three);
        key(three, "Home");
        expect(document.activeElement).toBe(one);
    });

    test("right-to-left swaps the arrows", async () => {
        renderThree({ rtl: true });
        const [one, two] = tabs();
        one.focus();
        key(one, "ArrowLeft");
        expect(document.activeElement).toBe(two);
        key(two, "ArrowRight");
        expect(document.activeElement).toBe(one);
    });

    test("a vertical tab bar moves on Up and Down, not Left and Right", async () => {
        renderThree({ vertical: true });
        const [one, two] = tabs();
        one.focus();
        key(one, "ArrowRight");
        expect(document.activeElement).toBe(one);
        key(one, "ArrowDown");
        expect(document.activeElement).toBe(two);
        key(two, "ArrowUp");
        expect(document.activeElement).toBe(one);
    });
});
