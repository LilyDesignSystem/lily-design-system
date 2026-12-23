import { fireEvent, render, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import Splitter from "./Splitter";
import SplitView from "./SplitView";

test("locked dividers stay focusable but ignore resizing until re-enabled", () => {
    const onChange = vi.fn();
    const view = (locked: boolean) => (
        <Splitter
            label="Sidebar"
            aria-disabled={locked}
            onChange={onChange}
        />
    );
    const { rerender } = render(view(true));
    const handle = screen.getByRole("separator");
    handle.focus();
    fireEvent.keyDown(handle, { key: "End" });
    expect(document.activeElement).toBe(handle);
    expect(onChange).not.toHaveBeenCalled();
    rerender(view(false));
    fireEvent.keyDown(handle, { key: "ArrowRight" });
    expect(onChange).toHaveBeenCalledExactlyOnceWith(51);
});
test("a splitter ignores composing keys and held Enter without suppressing repeated arrows", () => {
    const onCommit = vi.fn();
    render(
        <Splitter
            label="Side"
            onCommit={onCommit}
            step={3}
        />,
    );
    const handle = screen.getByRole("separator");
    fireEvent.keyDown(handle, { key: "ArrowRight", keyCode: 229 });
    fireEvent.keyDown(handle, { key: "Enter", repeat: true });
    expect(onCommit).not.toHaveBeenCalled();
    fireEvent.keyDown(handle, { key: "ArrowRight", repeat: true });
    expect(onCommit).toHaveBeenCalledExactlyOnceWith(53);
});
test("live position follows bounds, units and callback changes", () => {
    const first = vi.fn(),
        next = vi.fn();
    const { rerender } = render(
        <Splitter
            label="Width"
            onChange={first}
            value={60}
            step={5}
        />,
    );
    const handle = screen.getByRole("separator");
    fireEvent.keyDown(handle, { key: "ArrowRight" });
    expect(first).toHaveBeenCalledExactlyOnceWith(65);
    rerender(
        <Splitter
            label="Width"
            onChange={next}
            value={60}
            max={62}
            unitSize={2}
            step={2}
        />,
    );
    expect(handle.getAttribute("aria-valuenow")).toBe("62");
    expect(handle.style.getPropertyValue("--splitter-position")).toBe("124px");
    fireEvent.keyDown(handle, { key: "ArrowLeft" });
    expect(next).toHaveBeenCalledExactlyOnceWith(60);
    expect(first).toHaveBeenCalledTimes(1);
});
test("each split view identifies its own primary pane and exposes a bounded percentage", () => {
    const { container } = render(
        <>
            <SplitView
                primary="Files"
                secondary="Editor"
                label="Editor"
                splitPercent={159}
            />
            <SplitView
                primary="Contents"
                secondary="Preview"
                label="Preview"
                splitPercent={-9}
            />
        </>,
    );
    const separators = screen.getAllByRole("separator");
    const panes = container.querySelectorAll(".split-view-primary");
    expect(separators.map((node) => node.getAttribute("aria-valuenow"))).toEqual(["100", "0"]);
    separators.forEach((node, i) =>
        expect(document.getElementById(node.getAttribute("aria-controls")!)).toBe(panes[i]),
    );
});
test("a custom divider has one keyboard handler and can be replaced by the default", () => {
    const onSplitChange = vi.fn();
    const props = { primary: "Files", secondary: "Editor", label: "Workspace", onSplitChange };
    const { rerender } = render(
        <SplitView
            {...props}
            divider={
                <Splitter
                    label="Custom"
                    step={7}
                />
            }
        />,
    );
    fireEvent.keyDown(screen.getByRole("separator"), { key: "ArrowRight" });
    expect(onSplitChange).toHaveBeenCalledExactlyOnceWith(57);
    rerender(
        <SplitView
            {...props}
            splitPercent={32}
        />,
    );
    const divider = screen.getByRole("separator");
    fireEvent.keyDown(divider, { key: "ArrowDown" });
    expect(onSplitChange.mock.calls).toEqual([[57], [33]]);
});
