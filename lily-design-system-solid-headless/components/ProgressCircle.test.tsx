import { render, screen } from "@solidjs/testing-library";
import { describe, expect, test } from "vitest";

import Subject from "./ProgressCircle";

describe("ProgressCircle", () => {
    test("renders with progressbar role", () => {
        render(() => <Subject label="Loading" />);
        expect(screen.getByRole("progressbar")).toBeTruthy();
    });

    test("has aria-label", () => {
        render(() => <Subject label="Upload progress" />);
        expect(screen.getByLabelText("Upload progress")).toBeTruthy();
    });

    test("sets aria-valuenow", () => {
        render(() => (
            <Subject
                label="P"
                value={75}
            />
        ));
        expect(screen.getByRole("progressbar").getAttribute("aria-valuenow")).toBe("75");
    });

    test("sets aria-valuemin and aria-valuemax", () => {
        render(() => (
            <Subject
                label="P"
                min={0}
                max={200}
            />
        ));
        const el = screen.getByRole("progressbar");
        expect(el.getAttribute("aria-valuemin")).toBe("0");
        expect(el.getAttribute("aria-valuemax")).toBe("200");
    });

    test("renders children", () => {
        render(() => <Subject label="P">75%</Subject>);
        expect(screen.getByRole("progressbar").textContent).toContain("75%");
    });

    test("passes through attributes", () => {
        render(() => (
            <Subject
                label="P"
                data-testid="pc"
            />
        ));
        expect(screen.getByTestId("pc")).toBeTruthy();
    });
});

test("--progress is how far through the range, and the caller's style is kept", () => {
    render(() => (
        <Subject
            label="Profile"
            value={4}
            max={6}
            style={{ color: "red" }}
        />
    ));
    const ring = screen.getByRole("progressbar");
    expect(ring.style.getPropertyValue("--progress")).toBe("66.6667");
    expect(ring.style.color).toBe("red");
});

test("--progress goes before a style given as text, and is left out with no number", () => {
    render(() => (
        <Subject
            label="Text"
            value={1}
            max={4}
            style="color: red"
        />
    ));
    render(() => (
        <Subject
            label="Unknown"
            value={NaN}
            style="color: red"
        />
    ));
    const [ring, unknown] = screen.getAllByRole("progressbar");
    expect(ring.style.getPropertyValue("--progress")).toBe("25");
    expect(ring.style.color).toBe("red");
    expect(unknown.style.getPropertyValue("--progress")).toBe("");
});
