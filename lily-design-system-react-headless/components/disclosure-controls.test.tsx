import { createRef, type ReactNode, type ToggleEventHandler } from "react";
import { fireEvent, render, waitFor } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import Details from "./Details";
import AccordionListItem from "./AccordionListItem";
import Collapsible from "./Collapsible";
import Thinking from "./Thinking";
import ToolCall from "./ToolCall";
import ShowMore from "./ShowMore";

type Props = {
    open?: boolean;
    onChange?: (value: boolean) => void;
    onToggle?: ToggleEventHandler<HTMLDetailsElement>;
    "aria-disabled"?: boolean;
};
const views: Record<string, (props: Props) => ReactNode> = {
    Details: (props) => (
        <Details
            summary="Notes"
            {...props}
        >
            Body
        </Details>
    ),
    Collapsible: (props) => (
        <Collapsible
            summary="Notes"
            {...props}
        >
            Body
        </Collapsible>
    ),
    AccordionListItem: (props) => (
        <ol>
            <AccordionListItem {...props}>
                <summary>Notes</summary>Body
            </AccordionListItem>
        </ol>
    ),
    Thinking: (props) => (
        <Thinking
            label="Notes"
            {...props}
        >
            Body
        </Thinking>
    ),
    ToolCall: (props) => (
        <ToolCall
            summary="Notes"
            {...props}
        >
            Body
        </ToolCall>
    ),
};

for (const [name, view] of Object.entries(views)) {
    test(name + " follows a parent update without reporting an edit", async () => {
        const onChange = vi.fn();
        const { container, rerender } = render(view({ open: false, onChange }));
        const panel = container.querySelector("details")!;
        rerender(view({ open: true, onChange }));
        expect(panel.open).toBe(true);
        fireEvent(panel, new Event("toggle"));
        expect(onChange).not.toHaveBeenCalled();
        rerender(view({ open: false, onChange }));
        expect(panel.open).toBe(false);
    });
    test(name + " lets consumers observe a toggle without losing the state callback", async () => {
        const onChange = vi.fn(),
            onToggle = vi.fn();
        const { getByText } = render(view({ onChange, onToggle }));
        fireEvent.click(getByText("Notes"));
        await waitFor(() => expect(onChange).toHaveBeenCalledWith(true));
        expect(onToggle).toHaveBeenCalledOnce();
        expect(onChange).toHaveBeenCalledOnce();
    });
    test(name + " blocks unavailable controls until enabled", () => {
        const { container, rerender } = render(view({ "aria-disabled": true }));
        const summary = container.querySelector("summary")!;
        const panel = container.querySelector("details")!;
        expect(fireEvent.click(summary)).toBe(false);
        expect(panel.open).toBe(false);
        expect(fireEvent.keyDown(summary, { key: "Enter" })).toBe(false);
        expect(fireEvent.keyUp(summary, { key: " " })).toBe(false);
        expect(fireEvent.keyDown(summary, { key: "Tab" })).toBe(true);
        rerender(view({ "aria-disabled": false }));
        fireEvent.click(summary);
        expect(panel.open).toBe(true);
    });
}

test("a nested disclosure only notifies its own listeners", async () => {
    const outer = vi.fn(),
        inner = vi.fn();
    const { getByText } = render(
        <Details
            summary="Outer"
            onToggle={outer}
        >
            <Details
                summary="Inner"
                onToggle={inner}
            >
                More
            </Details>
        </Details>,
    );
    fireEvent.click(getByText("Inner"));
    await waitFor(() => expect(inner).toHaveBeenCalledOnce());
    expect(outer).not.toHaveBeenCalled();
});

test("a consumer ref and print preview can share a disclosure in an iframe", () => {
    const frame = document.createElement("iframe");
    document.body.appendChild(frame);
    try {
        const win = frame.contentWindow!;
        const ref = createRef<HTMLDetailsElement>();
        const { unmount } = render(
            <Details
                summary="Notes"
                ref={ref}
            >
                Body
            </Details>,
            { container: win.document.body.appendChild(win.document.createElement("div")) },
        );
        const panel = ref.current!;
        window.dispatchEvent(new Event("beforeprint"));
        expect(panel.open).toBe(false);
        win.dispatchEvent(new Event("beforeprint"));
        expect(panel.open).toBe(true);
        win.dispatchEvent(new Event("afterprint"));
        expect(panel.open).toBe(false);
        unmount();
        expect(ref.current).toBeNull();
    } finally {
        frame.remove();
    }
});
test("ShowMore prevents a disabled click and respects cancellation in capture", () => {
    const onChange = vi.fn();
    const props = { moreLabel: "More", lessLabel: "Less", onChange };
    const { getByRole, rerender } = render(
        <ShowMore
            {...props}
            aria-disabled="true"
        />,
    );
    const control = getByRole("button");
    expect(control.getAttribute("aria-disabled")).toBe("true");
    expect(fireEvent.click(control)).toBe(false);
    rerender(
        <ShowMore
            {...props}
            onClickCapture={(event: React.MouseEvent) => event.preventDefault()}
        />,
    );
    fireEvent.click(control);
    expect(onChange).not.toHaveBeenCalled();
    rerender(<ShowMore {...props} />);
    fireEvent.click(control);
    expect(onChange).toHaveBeenCalledWith(true);
});
