import { render, screen, fireEvent } from "@testing-library/svelte";
import { userEvent } from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import Host from "./TreeNavigation.test.svelte";

const item = (name: string) => screen.getByRole("treeitem", { name });

for (const menu of [false, true]) {
    const name = menu ? "TreeMenu" : "TreeList";
    test(`${name} moves the tab stop through available items and returns it to a collapsed branch`, async () => {
        const { rerender } = render(Host, { props: { menu } });
        const user = userEvent.setup();
        const folder = item("Projects");
        const report = item("Report");
        expect(folder.tabIndex).toBe(0);
        folder.focus();
        await user.keyboard("{ArrowDown}");
        expect(document.activeElement).toBe(report);
        expect([folder.tabIndex, report.tabIndex]).toEqual([-1, 0]);
        await rerender({ expanded: false });
        expect(document.activeElement).toBe(folder);
        expect([folder.tabIndex, report.tabIndex]).toEqual([0, -1]);
        await user.keyboard("{ArrowDown}");
        expect(document.activeElement).toBe(item("Archive"));
    });
    test(`${name} leaves the editor and cancelled navigation keys alone`, async () => {
        const user = userEvent.setup();
        const onkeydown = vi.fn((event: KeyboardEvent) => event.preventDefault());
        const { rerender } = render(Host, { props: { menu, onkeydown } });
        const first = item("Projects");
        first.focus();
        await user.keyboard("{End}");
        expect(onkeydown).toHaveBeenCalledTimes(1);
        expect(document.activeElement).toBe(first);
        await rerender({ onkeydown: undefined });
        await fireEvent.keyDown(first, { key: "ArrowDown", keyCode: 229 });
        expect(document.activeElement).toBe(first);
        const editor = screen.getByRole("textbox");
        editor.focus();
        await user.keyboard("{Home}{ArrowDown}{End}");
        expect(document.activeElement).toBe(editor);
    });
}

test("an unavailable item blocks clicks until the parent enables it", async () => {
    const onactivate = vi.fn();
    const { rerender } = render(Host, { props: { onactivate } });
    const user = userEvent.setup();
    await user.click(item("Draft"));
    expect(onactivate).not.toHaveBeenCalled();
    await rerender({ unavailable: false });
    item("Projects").focus();
    await user.keyboard("{ArrowRight}");
    expect(document.activeElement).toBe(item("Draft"));
    await user.click(item("Draft"));
    expect(onactivate).toHaveBeenCalledTimes(1);
});
