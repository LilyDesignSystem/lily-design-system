import { createRef } from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { test, expect, vi } from "vitest";
import SegmentGroup from "./SegmentGroup";
import SegmentGroupItem from "./SegmentGroupItem";
import TabBar from "./TabBar";
import TabBarButton from "./TabBarButton";
import ToolBar from "./ToolBar";
import DataTable from "./DataTable";
import FileTree from "./FileTree";
import TransferList from "./TransferList";

test("moving a segment selection skips disabled items and cannot submit the enclosing form", () => {
    const submit = vi.fn((event) => event.preventDefault());
    render(
        <form onSubmit={submit}>
            <SegmentGroup label="Interval">
                <SegmentGroupItem checked>Day</SegmentGroupItem>
                <SegmentGroupItem disabled>Week</SegmentGroupItem>
                <SegmentGroupItem>Month</SegmentGroupItem>
            </SegmentGroup>
        </form>,
    );
    const [day, , month] = screen.getAllByRole("radio");
    day.focus();
    fireEvent.keyDown(day, { key: "ArrowRight" });
    expect(document.activeElement).toBe(month);
    expect(month.getAttribute("aria-checked")).toBe("true");
    expect(month.tabIndex).toBe(0);
    expect(submit).not.toHaveBeenCalled();
});
test("rerendering the same controlled radio selection restores the parent's checked state", () => {
    const view = () => (
        <SegmentGroup label="Interval">
            <SegmentGroupItem checked>Day</SegmentGroupItem>
            <SegmentGroupItem checked={false}>Month</SegmentGroupItem>
        </SegmentGroup>
    );
    const { rerender } = render(view());
    const [day, month] = screen.getAllByRole("radio");
    fireEvent.click(month);
    rerender(view());
    expect(day.getAttribute("aria-checked")).toBe("true");
    expect(month.getAttribute("aria-checked")).toBe("false");
    expect(day.tabIndex).toBe(0);
});
test("a tab bar recovers its tab stop when the selected tab becomes disabled", async () => {
    const view = (disabled: boolean) => (
        <TabBar label="Account">
            <TabBarButton
                selected
                disabled={disabled}
                controls="a"
            >
                Profile
            </TabBarButton>
            <TabBarButton controls="b">Security</TabBarButton>
        </TabBar>
    );
    const { rerender } = render(view(false));
    const [profile, security] = screen.getAllByRole("tab");
    expect(profile.getAttribute("type")).toBe("button");
    rerender(view(true));
    await waitFor(() => expect(security.tabIndex).toBe(0));
    expect(profile.tabIndex).toBe(-1);
});
test("a toolbar moves the tab stop when an action becomes unavailable", () => {
    const view = (hidden: boolean) => (
        <ToolBar label="Edit">
            <button hidden={hidden}>First</button>
            <button>Second</button>
        </ToolBar>
    );
    const { rerender } = render(view(false));
    const [first, second] = screen.getAllByRole("button");
    expect(second.tabIndex).toBe(-1);
    rerender(view(true));
    expect(first.tabIndex).toBe(-1);
    expect(second.tabIndex).toBe(0);
});
test("data tables can hand arrow keys to the caller and take them back without remounting", () => {
    const view = (manual: boolean) => (
        <DataTable
            label="Orders"
            data-consumer-keys={manual ? "" : undefined}
        >
            <tbody>
                <tr>
                    <td
                        role="gridcell"
                        tabIndex={0}
                    >
                        A
                    </td>
                    <td
                        role="gridcell"
                        tabIndex={-1}
                    >
                        B
                    </td>
                </tr>
            </tbody>
        </DataTable>
    );
    const { rerender } = render(view(false));
    const [a, b] = screen.getAllByRole("gridcell");
    a.focus();
    fireEvent.keyDown(a, { key: "ArrowRight" });
    expect(document.activeElement).toBe(b);
    rerender(view(true));
    expect(fireEvent.keyDown(b, { key: "ArrowLeft" })).toBe(true);
    expect(document.activeElement).toBe(b);
    rerender(view(false));
    fireEvent.keyDown(b, { key: "ArrowLeft" });
    expect(document.activeElement).toBe(a);
});
test("a file tree exposes its root and navigates files added after mount", async () => {
    const ref = createRef<HTMLUListElement>();
    const view = (extra: boolean) => (
        <FileTree
            ref={ref}
            label="Files"
        >
            <li role="treeitem">Agenda</li>
            {extra && <li role="treeitem">Notes</li>}
        </FileTree>
    );
    const { rerender, unmount } = render(view(false));
    expect(ref.current).toBe(screen.getByRole("tree"));
    const first = screen.getByRole("treeitem");
    first.focus();
    rerender(view(true));
    await waitFor(() => expect(screen.getByText("Notes").tabIndex).toBe(-1));
    fireEvent.keyDown(first, { key: "ArrowDown" });
    expect(document.activeElement).toBe(screen.getByText("Notes"));
    unmount();
    expect(ref.current).toBeNull();
});
test("a transfer preserves focus explicitly moved outside the widget", async () => {
    const external = createRef<HTMLInputElement>();
    render(
        <>
            <input ref={external} />
            <TransferList
                label="Roles"
                sourceLabel="Source"
                targetLabel="Target"
                source={<button>Admin</button>}
                target={<button>Editor</button>}
                actions={
                    <button
                        data-transfer-to="target"
                        onClick={(event) => {
                            event.currentTarget.disabled = true;
                            external.current!.focus();
                        }}
                    >
                        Move
                    </button>
                }
            />
        </>,
    );
    const move = screen.getByRole("button", { name: "Move" });
    move.focus();
    fireEvent.click(move);
    await new Promise((done) => setTimeout(done, 5));
    expect(document.activeElement).toBe(external.current);
});
