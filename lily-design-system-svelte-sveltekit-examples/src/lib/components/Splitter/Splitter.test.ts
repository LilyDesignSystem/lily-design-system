import { render, screen } from "@testing-library/svelte";
import { describe, expect, test, vi } from "vitest";

import Subject from "./Splitter.svelte";

describe("Splitter", () => {
    test("renders a separator", () => {
        render(Subject, { props: { label: "Resize" } });
        expect(screen.getByRole("separator")).toBeTruthy();
    });

    test("has aria-label", () => {
        render(Subject, { props: { label: "Resize panels" } });
        expect(screen.getByLabelText("Resize panels")).toBeTruthy();
    });

    test("defaults to vertical orientation", () => {
        render(Subject, { props: { label: "Resize" } });
        expect(screen.getByRole("separator").getAttribute("aria-orientation")).toBe("vertical");
    });

    test("supports horizontal orientation", () => {
        render(Subject, { props: { label: "Resize", orientation: "horizontal" } });
        expect(screen.getByRole("separator").getAttribute("aria-orientation")).toBe("horizontal");
    });

    test("is keyboard focusable", () => {
        render(Subject, { props: { label: "Resize" } });
        expect(screen.getByRole("separator").getAttribute("tabindex")).toBe("0");
    });

    test("passes through attributes", () => {
        render(Subject, { props: { label: "R", "data-testid": "sp" } });
        expect(screen.getByTestId("sp")).toBeTruthy();
    });

    test("unitSize: a pixel drag relative to the press, committed once (tasks.md P85-T9)", () => {
        const onChange = vi.fn();
        const onCommit = vi.fn();
        render(Subject, {
            props: {
                label: "Navigation width",
                value: 256,
                min: 208,
                max: 400,
                unitSize: 1,
                onChange,
                onCommit,
            },
        });
        const separator = screen.getByRole("separator");
        const fire = (type: string, clientX: number) => {
            const event = new MouseEvent(type, {
                bubbles: true,
                cancelable: true,
                button: 0,
                clientX,
            });
            Object.defineProperty(event, "pointerId", { value: 1 });
            separator.dispatchEvent(event);
        };
        fire("pointerdown", 260);
        fire("pointermove", 284);
        fire("pointerup", 284);
        expect(separator.getAttribute("aria-valuenow")).toBe("280");
        expect(onChange).toHaveBeenLastCalledWith(280);
        expect(onCommit.mock.calls).toEqual([[280]]);
    });
});
