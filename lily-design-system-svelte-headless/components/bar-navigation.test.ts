import { fireEvent, render } from "@testing-library/svelte";
import { createRawSnippet, tick } from "svelte";
import { expect, test, vi } from "vitest";
import ActionBar from "./ActionBar/ActionBar.svelte";
import TaskBar from "./TaskBar/TaskBar.svelte";
import ToolBar from "./ToolBar/ToolBar.svelte";
import ActionGroup from "./ActionGroup/ActionGroup.svelte";
import TabBar from "./TabBar/TabBar.svelte";
import Menu from "./Menu/Menu.svelte";
import MenuBar from "./MenuBar/MenuBar.svelte";
import ActionBarButton from "./ActionBarButton/ActionBarButton.svelte";
import TaskBarButton from "./TaskBarButton/TaskBarButton.svelte";
import ToolBarButton from "./ToolBarButton/ToolBarButton.svelte";
import TabBarButton from "./TabBarButton/TabBarButton.svelte";
import MenuBarButton from "./MenuBarButton/MenuBarButton.svelte";
import MenuItem from "./MenuItem/MenuItem.svelte";
import ContextMenuItem from "./ContextMenuItem/ContextMenuItem.svelte";

for (const [name, Subject] of Object.entries({
    ActionBar,
    TaskBar,
    ToolBar,
    ActionGroup,
    TabBar,
    Menu,
    MenuBar,
})) {
    test(`${name} repairs the keyboard entry point after actions change without moving focus`, async () => {
        const role =
            Subject === TabBar
                ? 'role="tab"'
                : Subject === Menu || Subject === MenuBar
                  ? 'role="menuitem"'
                  : "";
        const children = createRawSnippet(() => ({
            render: () =>
                `<div><button type="button" ${role}>Copy</button><button type="button" ${role}>Save</button></div>`,
        }));
        const props = {
            label: "Actions",
            children,
            ...(Subject === ActionBar
                ? { selectedCount: 1, selectedCountLabel: "1 selected" }
                : {}),
        };
        const { container } = render<typeof Subject>(Subject, { props });
        const [first, second] = container.querySelectorAll("button");
        expect([first.tabIndex, second.tabIndex]).toEqual([0, -1]);
        first.focus();
        first.setAttribute("aria-disabled", "true");
        await tick();
        expect([first.tabIndex, second.tabIndex]).toEqual([-1, 0]);
        expect(document.activeElement).toBe(first);
        second.hidden = true;
        await tick();
        expect([first.tabIndex, second.tabIndex]).toEqual([-1, -1]);
        const third = second.cloneNode(true) as HTMLButtonElement;
        third.hidden = false;
        third.textContent = "Print";
        second.after(third);
        await tick();
        expect([first.tabIndex, second.tabIndex, third.tabIndex]).toEqual([-1, -1, 0]);
        expect(document.activeElement).toBe(first);
    });
}

for (const [name, Subject] of Object.entries({
    ActionBarButton,
    TaskBarButton,
    ToolBarButton,
    TabBarButton,
    MenuBarButton,
    MenuItem,
    ContextMenuItem,
})) {
    test(`${name} blocks nested activation while unavailable without swallowing navigation`, async () => {
        const onclick = vi.fn();
        const onkeydowncapture = vi.fn();
        const children = createRawSnippet(() => ({ render: () => "<span>Save</span>" }));
        const props = {
            children,
            onclick,
            onkeydowncapture,
            "aria-disabled": true,
            ...(Subject === ActionBarButton
                ? { label: "Save" }
                : Subject === TabBarButton
                  ? { controls: "panel" }
                  : {}),
        };
        const { container, rerender } = render<typeof Subject>(Subject, { props });
        const nested = container.querySelector("span")!;
        const childClick = vi.fn();
        nested.addEventListener("click", childClick);
        expect(await fireEvent.click(nested)).toBe(false);
        expect(childClick).not.toHaveBeenCalled();
        expect(onclick).not.toHaveBeenCalled();
        expect(await fireEvent.keyDown(nested, { key: "Enter" })).toBe(false);
        expect(await fireEvent.keyDown(nested, { key: "ArrowRight" })).toBe(true);
        expect(onkeydowncapture).toHaveBeenCalledTimes(1);
        await rerender({ "aria-disabled": false });
        await fireEvent.click(nested);
        expect(childClick).toHaveBeenCalledTimes(1);
        expect(onclick).toHaveBeenCalledTimes(1);
    });
}
