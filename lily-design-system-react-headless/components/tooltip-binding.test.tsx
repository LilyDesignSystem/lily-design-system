import { fireEvent, render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import Tooltip from "./Tooltip";

test("a tooltip follows a replaced trigger with the same id and ignores its old node", () => {
    const view = (key: string) => (
        <>
            <button
                key={key}
                id="save"
            >
                Save
            </button>
            <Tooltip
                triggerId="save"
                label="Save draft"
            />
        </>
    );
    const { rerender } = render(view("old"));
    const old = screen.getByRole("button");
    fireEvent.pointerEnter(old);
    expect(screen.getByRole("tooltip")).toBeTruthy();
    rerender(view("new"));
    expect(screen.queryByRole("tooltip")).toBeNull();
    fireEvent.pointerEnter(old);
    expect(screen.queryByRole("tooltip")).toBeNull();
    fireEvent.pointerEnter(screen.getByRole("button"));
    expect(screen.getByRole("tooltip")).toBeTruthy();
});
test("a tooltip finds its trigger inside the same shadow root", () => {
    const host = document.createElement("div");
    const shadow = host.attachShadow({ mode: "open" });
    const container = document.createElement("div");
    shadow.append(container);
    document.body.append(host);
    try {
        render(<button id="save">Outside</button>);
        render(
            <>
                <button id="save">Inside</button>
                <Tooltip
                    triggerId="save"
                    label="Save draft"
                />
            </>,
            { container },
        );
        const panel = container.querySelector<HTMLElement>("[role=tooltip]")!;
        fireEvent.pointerEnter(document.getElementById("save")!);
        expect(panel.hidden).toBe(true);
        fireEvent.pointerEnter(container.querySelector("button")!);
        expect(panel.hidden).toBe(false);
    } finally {
        host.remove();
    }
});
