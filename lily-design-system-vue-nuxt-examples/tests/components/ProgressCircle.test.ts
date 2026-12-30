import { render, screen } from "@testing-library/vue";
import { describe, expect, test } from "vitest";

import Subject from "../../components/ProgressCircle.vue";

describe("ProgressCircle", () => {
    test("renders with Progress role", () => {
        render(Subject, { props: { label: "Loading" } });
        expect(screen.getByRole("progressbar")).toBeTruthy();
    });

    test("has aria-label", () => {
        render(Subject, { props: { label: "Upload progress" } });
        expect(screen.getByLabelText("Upload progress")).toBeTruthy();
    });

    test("sets aria-valuenow", () => {
        render(Subject, { props: { label: "P", value: 75 } });
        expect(screen.getByRole("progressbar").getAttribute("aria-valuenow")).toBe("75");
    });

    test("sets aria-valuemin and aria-valuemax", () => {
        render(Subject, { props: { label: "P", min: 0, max: 200 } });
        const el = screen.getByRole("progressbar");
        expect(el.getAttribute("aria-valuemin")).toBe("0");
        expect(el.getAttribute("aria-valuemax")).toBe("200");
    });

    test("renders children", () => {
        render(Subject, { props: { label: "P" }, slots: { default: "75%" } });
        expect(screen.getByRole("progressbar").textContent).toContain("75%");
    });

    test("passes through attributes", () => {
        render(Subject, { props: { label: "P", "data-testid": "pc" } });
        expect(screen.getByTestId("pc")).toBeTruthy();
    });
});

test("--progress is how far through the range, and the caller's style is kept", () => {
    render(Subject, {
        props: { label: "Profile", value: 4, max: 6 },
        attrs: { style: "color: red" },
    });
    const ring = screen.getByRole("progressbar");
    expect(ring.style.getPropertyValue("--progress")).toBe("66.6667");
    expect(ring.style.color).toBe("red");
});
