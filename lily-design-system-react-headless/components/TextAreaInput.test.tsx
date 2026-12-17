import { render, screen } from "@testing-library/react";
import { describe, expect, test, vi } from "vitest";

import Subject from "./TextAreaInput";

describe("TextAreaInput", () => {
    test("renders a text-area-input", () => {
        render(<Subject label="Comments" />);
        expect(screen.getByRole("textbox")).toBeTruthy();
    });

    test("has aria-label", () => {
        render(<Subject label="Your comments" />);
        expect(screen.getByLabelText("Your comments")).toBeTruthy();
    });

    test("sets rows attribute", () => {
        render(
            <Subject
                label="C"
                rows={5}
                data-testid="ta"
            />,
        );
        expect((screen.getByTestId("ta") as HTMLTextAreaElement).rows).toBe(5);
    });

    test("supports required", () => {
        render(
            <Subject
                label="C"
                required
            />,
        );
        expect((screen.getByRole("textbox") as HTMLTextAreaElement).required).toBe(true);
    });

    test("supports disabled", () => {
        render(
            <Subject
                label="C"
                disabled
            />,
        );
        expect((screen.getByRole("textbox") as HTMLTextAreaElement).disabled).toBe(true);
    });

    test("passes through attributes", () => {
        render(
            <Subject
                label="C"
                data-testid="ta"
            />,
        );
        expect(screen.getByTestId("ta")).toBeTruthy();
    });
});

describe("TextAreaInput autoResize (tasks.md P96-T53, as in the Svelte catalog)", () => {
    test("off: no data-auto-resize and no inline size", () => {
        render(
            <Subject
                label="C"
                value={"a\nb\nc"}
            />,
        );
        const field = screen.getByRole("textbox") as HTMLTextAreaElement;
        expect(field.hasAttribute("data-auto-resize")).toBe(false);
        expect(field.style.height).toBe("");
    });

    test("without field-sizing it fits the height to the text, and refits as the value changes", () => {
        const height = vi
            .spyOn(HTMLTextAreaElement.prototype, "scrollHeight", "get")
            .mockReturnValue(72);
        // jsdom's CSS.supports says yes to field-sizing, so make it say no to take the script path.
        vi.stubGlobal("CSS", { supports: () => false });
        try {
            const { rerender } = render(
                <Subject
                    label="C"
                    value="one"
                    autoResize
                />,
            );
            const field = screen.getByRole("textbox") as HTMLTextAreaElement;
            expect(field.hasAttribute("data-auto-resize")).toBe(true);
            expect(field.style.height).toBe("72px");
            height.mockReturnValue(24);
            rerender(
                <Subject
                    label="C"
                    value=""
                    autoResize
                />,
            );
            expect(field.style.height).toBe("24px");
            rerender(
                <Subject
                    label="C"
                    value=""
                />,
            );
            expect(field.style.height).toBe("");
        } finally {
            height.mockRestore();
            vi.unstubAllGlobals();
        }
    });

    test("with field-sizing it uses it and fits nothing by script", () => {
        vi.stubGlobal("CSS", { supports: (property: string) => property === "field-sizing" });
        try {
            render(
                <Subject
                    label="C"
                    value="one"
                    autoResize
                />,
            );
            const field = screen.getByRole("textbox") as HTMLTextAreaElement;
            expect(field.style.getPropertyValue("field-sizing")).toBe("content");
            expect(field.style.height).toBe("");
        } finally {
            vi.unstubAllGlobals();
        }
    });

    test("without field-sizing it refits when the width changes, not when only the height does", () => {
        const height = vi
            .spyOn(HTMLTextAreaElement.prototype, "scrollHeight", "get")
            .mockReturnValue(40);
        let width = 200;
        const clientWidth = vi
            .spyOn(HTMLTextAreaElement.prototype, "clientWidth", "get")
            .mockImplementation(() => width);
        let notify: () => void = () => {};
        const disconnect = vi.fn();
        vi.stubGlobal("CSS", { supports: () => false });
        vi.stubGlobal(
            "ResizeObserver",
            class {
                constructor(callback: () => void) {
                    notify = callback;
                }
                observe() {}
                disconnect = disconnect;
            },
        );
        try {
            const { unmount } = render(
                <Subject
                    label="C"
                    value="one"
                    autoResize
                    style={{ boxSizing: "border-box", border: "3px solid" }}
                />,
            );
            const field = screen.getByRole("textbox") as HTMLTextAreaElement;
            expect(field.style.height).toBe("46px");
            height.mockReturnValue(80);
            notify();
            expect(field.style.height).toBe("46px");
            width = 120;
            notify();
            expect(field.style.height).toBe("86px");
            unmount();
            expect(disconnect).toHaveBeenCalled();
        } finally {
            height.mockRestore();
            clientWidth.mockRestore();
            vi.unstubAllGlobals();
        }
    });
});
