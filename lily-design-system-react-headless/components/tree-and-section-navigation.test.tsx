import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { createRef } from "react";
import { expect, test, vi } from "vitest";
import TreeNav from "./TreeNav";
import TreeList from "./TreeList";
import TreeListItem from "./TreeListItem";
import SectionNav from "./SectionNav";
import SectionList from "./SectionList";
import SectionLink from "./SectionLink";
const item = (name: string) => screen.getByRole("treeitem", { name });
function tree(expanded = true) {
    return (
        <TreeList label="Files">
            <TreeListItem
                label="Work"
                expanded={expanded}
            >
                Work
                <TreeList label="Documents">
                    <TreeListItem aria-disabled="true">Unavailable</TreeListItem>
                    <TreeListItem>Report</TreeListItem>
                </TreeList>
            </TreeListItem>
            <TreeListItem>Archive</TreeListItem>
        </TreeList>
    );
}
test("nested tree groups share one entry point and skip disabled choices", () => {
    render(tree());
    const folder = item("Work");
    expect(screen.getAllByRole("tree")).toHaveLength(1);
    expect(screen.getByRole("group", { name: "Documents" })).toBeTruthy();
    expect(folder.tabIndex).toBe(0);
    folder.focus();
    fireEvent.keyDown(folder, { key: "ArrowRight" });
    expect(document.activeElement).toBe(item("Report"));
    expect(folder.tabIndex).toBe(-1);
    expect(item("Report").tabIndex).toBe(0);
    fireEvent.keyDown(item("Report"), { key: "ArrowDown" });
    expect(document.activeElement).toBe(item("Archive"));
});
test("collapsing a folder externally returns focus from the hidden branch", async () => {
    const { rerender } = render(tree());
    const report = item("Report");
    report.focus();
    rerender(tree(false));
    await waitFor(() => expect(document.activeElement).toBe(item("Work")));
    expect(report.tabIndex).toBe(-1);
    fireEvent.keyDown(item("Work"), { key: "ArrowDown" });
    expect(document.activeElement).toBe(item("Archive"));
});
test("a tree leaves keys from a nested text field and composing keys alone", () => {
    render(
        <TreeList label="Files">
            <TreeListItem label="Edit">
                <input />
            </TreeListItem>
            <TreeListItem>End</TreeListItem>
        </TreeList>,
    );
    const input = screen.getByRole("textbox");
    input.focus();
    fireEvent.keyDown(input, { key: "End" });
    expect(document.activeElement).toBe(input);
    const first = item("Edit");
    first.focus();
    fireEvent.keyDown(first, { key: "End", keyCode: 229 });
    expect(document.activeElement).toBe(first);
});
test("a forwarded ref and a cancellable key listener coexist with navigation", () => {
    const ref = createRef<HTMLOListElement>();
    const key = vi.fn().mockImplementationOnce((event) => event.preventDefault());
    render(
        <TreeList
            label="Files"
            ref={ref}
            onKeyDown={key}
        >
            <TreeListItem>A</TreeListItem>
            <TreeListItem>B</TreeListItem>
        </TreeList>,
    );
    expect(ref.current).toBe(screen.getByRole("tree"));
    const first = item("A");
    first.focus();
    fireEvent.keyDown(first, { key: "End" });
    expect(document.activeElement).toBe(first);
    fireEvent.keyDown(first, { key: "End" });
    expect(document.activeElement).toBe(item("B"));
    expect(key).toHaveBeenCalledTimes(2);
});
test("unavailable tree items block clicks and expansion requests", () => {
    const onClick = vi.fn(),
        onExpandedChange = vi.fn();
    render(
        <TreeListItem
            onClick={onClick}
            expanded={false}
            onExpandedChange={onExpandedChange}
            aria-disabled="true"
        >
            Folder
        </TreeListItem>,
    );
    const folder = item("Folder");
    fireEvent.click(folder);
    fireEvent.keyDown(folder, { key: "ArrowRight" });
    expect(onClick).not.toHaveBeenCalled();
    expect(onExpandedChange).not.toHaveBeenCalled();
});
test("section links use their visible text when no name is supplied", () => {
    render(
        <SectionNav
            label="Topics"
            aria-label=" "
        >
            <SectionList
                label="Contents"
                aria-label=" "
            >
                <li>
                    <SectionLink
                        label="  "
                        href="#fees"
                    >
                        Fees
                    </SectionLink>
                </li>
            </SectionList>
        </SectionNav>,
    );
    expect(
        screen
            .getByRole("navigation", { name: "Topics" })
            .contains(screen.getByRole("list", { name: "Contents" })),
    ).toBe(true);
    expect(screen.getByRole("link", { name: "Fees" }).hasAttribute("aria-label")).toBe(false);
});
test("a blank override leaves tree navigation named", () => {
    render(
        <TreeNav
            label="Folders"
            aria-label=" "
        >
            {tree()}
        </TreeNav>,
    );
    expect(
        screen.getByRole("navigation", { name: "Folders" }).contains(screen.getByRole("tree")),
    ).toBe(true);
});
