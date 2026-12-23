import { render, screen } from "@solidjs/testing-library";
import { describe, expect, test } from "vitest";

import Subject from "./Splitter";

describe("Splitter", () => {
    test("renders a separator", () => {
        render(() => <Subject label="Resize" />);
        expect(screen.getByRole("separator")).toBeTruthy();
    });

    test("has aria-label", () => {
        render(() => <Subject label="Resize panels" />);
        expect(screen.getByLabelText("Resize panels")).toBeTruthy();
    });

    test("defaults to vertical orientation", () => {
        render(() => <Subject label="Resize" />);
        expect(screen.getByRole("separator").getAttribute("aria-orientation")).toBe("vertical");
    });

    test("supports horizontal orientation", () => {
        render(() => (
            <Subject
                label="Resize"
                orientation="horizontal"
            />
        ));
        expect(screen.getByRole("separator").getAttribute("aria-orientation")).toBe("horizontal");
    });

    test("is keyboard focusable", () => {
        render(() => <Subject label="Resize" />);
        expect(screen.getByRole("separator").getAttribute("tabindex")).toBe("0");
    });

    test("passes through attributes", () => {
        render(() => (
            <Subject
                label="R"
                data-testid="sp"
            />
        ));
        expect(screen.getByTestId("sp")).toBeTruthy();
    });
});

test("clamps the initial position and reports one commit per effective key press", () => {
    render(() => (
        <Subject
            label="Resize"
            value={120}
            min={10}
            max={80}
            unitSize={2}
            step={5}
        />
    ));
    const bar = screen.getByRole("separator");
    const commits: number[] = [];
    bar.addEventListener("splitter-commit", (event) =>
        commits.push((event as CustomEvent).detail.value),
    );
    const key = (key: string, repeat = false) =>
        bar.dispatchEvent(
            new KeyboardEvent("keydown", { key, repeat, bubbles: true, cancelable: true }),
        );
    expect(bar.getAttribute("aria-valuenow")).toBe("80");
    expect(bar.style.getPropertyValue("--splitter-position")).toBe("160px");
    key("ArrowRight");
    key("ArrowLeft");
    expect(bar.style.getPropertyValue("--splitter-position")).toBe("150px");
    key("Enter");
    key("Enter", true);
    expect(bar.getAttribute("aria-valuenow")).toBe("10");
    key("Enter");
    expect(bar.getAttribute("aria-valuenow")).toBe("75");
    expect(commits).toEqual([75, 10, 75]);
});
