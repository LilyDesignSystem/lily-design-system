// The rest of the overlay components on the native path, in a real browser (tasks.md P75-T1): drawer, sheet,
// alert-dialog, context-menu, split-button, action-group and contextual-help. As in overlays.browser.ts, each assertion
// is one jsdom cannot make: the top layer, light dismiss and where the browser puts focus.
import { type Component, flushSync, mount, unmount } from "svelte";
import { afterEach, expect, test } from "vitest";
import { userEvent } from "vitest/browser";
import ActionGroupFixture from "./ActionGroupFixture.svelte";
import AlertDialogFixture from "./AlertDialogFixture.svelte";
import ContextMenuFixture from "./ContextMenuFixture.svelte";
import ContextualHelpFixture from "./ContextualHelpFixture.svelte";
import DrawerFixture from "./DrawerFixture.svelte";
import SplitButtonFixture from "./SplitButtonFixture.svelte";

let mounted: Record<string, unknown> | undefined;

function show(fixture: Component<Record<string, never>>): void {
    mounted = mount(fixture, { target: document.body, props: {} });
    flushSync();
}

function $(selector: string): HTMLElement {
    const found = document.querySelector<HTMLElement>(selector);
    if (!found) throw new Error(`no element matches ${selector}`);
    return found;
}

const state = () => $("#state").textContent;
const focused = () => document.activeElement;
const focusedText = () => document.activeElement?.textContent?.trim();

// Open from the keyboard, so the opener has focus to go back to: in WebKit a mouse click does not focus a button.
async function pressEnterOn(element: HTMLElement): Promise<void> {
    element.focus();
    await userEvent.keyboard("{Enter}");
}

afterEach(async () => {
    if (mounted) await unmount(mounted);
    mounted = undefined;
    (document.activeElement as HTMLElement | null)?.blur();
});

test("drawer: opens as a modal, the page behind is inert, Escape closes it and focus returns", async () => {
    show(DrawerFixture);
    await pressEnterOn($("#open-drawer"));
    expect($("dialog.drawer").matches(":modal")).toBe(true);
    $("#behind").focus();
    expect(focused()).not.toBe($("#behind"));
    await userEvent.keyboard("{Escape}");
    await expect.poll(state).toBe("closed");
    await expect.poll(focused).toBe($("#open-drawer"));
});

test("drawer: Escape with a popover open inside closes only the popover", async () => {
    show(DrawerFixture);
    await userEvent.click($("#open-drawer"));
    await userEvent.click($("#drawer-tip"));
    expect($("#drawer-info").matches(":popover-open")).toBe(true);
    await userEvent.click($("#drawer-tip-inside"));
    await userEvent.keyboard("{Escape}");
    expect($("#drawer-info").matches(":popover-open")).toBe(false);
    expect(state()).toBe("drawer");
    expect($("dialog.drawer").matches(":modal")).toBe(true);
    await userEvent.keyboard("{Escape}");
    await expect.poll(state).toBe("closed");
});

test("sheet: opens as a modal, Escape closes it and focus returns", async () => {
    show(DrawerFixture);
    await pressEnterOn($("#open-sheet"));
    expect($("dialog.sheet").matches(":modal")).toBe(true);
    await userEvent.keyboard("{Escape}");
    await expect.poll(state).toBe("closed");
    await expect.poll(focused).toBe($("#open-sheet"));
});

test("alert-dialog: opens as a modal with focus inside, Escape closes it and focus returns", async () => {
    show(AlertDialogFixture);
    await pressEnterOn($("#opener"));
    const dialog = $("[role='alertdialog']");
    expect(dialog.matches(":modal")).toBe(true);
    await expect.poll(() => dialog.contains(focused())).toBe(true);
    await userEvent.keyboard("{Escape}");
    await expect.poll(state).toBe("closed");
    await expect.poll(focused).toBe($("#opener"));
});

// macOS fires contextmenu on mousedown, and Firefox and WebKit then light-dismissed the menu on the same click's pointerup
// until the menu waited for the button to come up.
test("context-menu: a right-click opens it in the top layer with focus on the first item; the arrows wrap", async () => {
    show(ContextMenuFixture);
    await userEvent.click($("#target"), { button: "right" });
    expect($(".context-menu").matches(":popover-open")).toBe(true);
    await expect.poll(focusedText).toBe("Open");
    await userEvent.keyboard("{ArrowUp}");
    expect(focusedText()).toBe("Delete");
    await userEvent.keyboard("{ArrowDown}");
    expect(focusedText()).toBe("Open");
});

test("context-menu: Escape closes it and focus returns to what opened it", async () => {
    show(ContextMenuFixture);
    // Opened from the keyboard (the Menu key or Shift+F10 fires contextmenu on the focused target): in WebKit a mouse
    // press clears focus, so after a right-click there is nothing to return to.
    $("#target").focus();
    $("#target").dispatchEvent(new MouseEvent("contextmenu", { bubbles: true, cancelable: true }));
    await expect.poll(focusedText).toBe("Open");
    await userEvent.keyboard("{Escape}");
    expect($(".context-menu").matches(":popover-open")).toBe(false);
    await expect.poll(state).toBe("closed");
    await expect.poll(focused).toBe($("#target"));
});

test("context-menu: a press outside closes it (light dismiss)", async () => {
    show(ContextMenuFixture);
    await userEvent.click($("#target"), { button: "right" });
    await expect.poll(focusedText).toBe("Open");
    await userEvent.click($("#outside"));
    expect($(".context-menu").matches(":popover-open")).toBe(false);
    await expect.poll(state).toBe("closed");
});

test("split-button: the trigger opens the menu in the top layer; a choice closes it and focus returns to the trigger", async () => {
    show(SplitButtonFixture);
    const trigger = $(".split-button-menu-trigger");
    await pressEnterOn(trigger);
    expect($(".split-button-menu").matches(":popover-open")).toBe(true);
    await expect.poll(() => trigger.getAttribute("aria-expanded")).toBe("true");
    await pressEnterOn($("[role='menuitem']"));
    expect($("#chosen").textContent).toBe("draft");
    expect($(".split-button-menu").matches(":popover-open")).toBe(false);
    await expect.poll(state).toBe("closed");
    await expect.poll(focused).toBe(trigger);
});

test("split-button: a pointer choice closes the menu", async () => {
    show(SplitButtonFixture);
    await userEvent.click($(".split-button-menu-trigger"));
    await userEvent.click($("[role='menuitem']"));
    expect($("#chosen").textContent).toBe("draft");
    expect($(".split-button-menu").matches(":popover-open")).toBe(false);
    await expect.poll(state).toBe("closed");
});

test("split-button: Escape closes the menu", async () => {
    show(SplitButtonFixture);
    await userEvent.click($(".split-button-menu-trigger"));
    await userEvent.keyboard("{Escape}");
    expect($(".split-button-menu").matches(":popover-open")).toBe(false);
    await expect.poll(state).toBe("closed");
});

test("action-group: one tab stop, the arrows move between the controls and wrap", async () => {
    show(ActionGroupFixture);
    await userEvent.tab();
    expect(focusedText()).toBe("Cut");
    await userEvent.keyboard("{End}");
    expect(focused()).toBe($(".action-group-overflow-trigger"));
    await userEvent.keyboard("{Home}");
    expect(focusedText()).toBe("Cut");
    await userEvent.keyboard(
        document.documentElement.dir === "rtl" ? "{ArrowRight}" : "{ArrowLeft}",
    );
    expect(focused()).toBe($(".action-group-overflow-trigger"));
    await userEvent.tab({ shift: true });
    expect($(".action-group").contains(focused())).toBe(false);
});

test("action-group: the overflow trigger opens its menu in the top layer, and Escape closes it", async () => {
    show(ActionGroupFixture);
    const trigger = $(".action-group-overflow-trigger");
    await userEvent.click(trigger);
    expect($(".action-group-overflow-menu").matches(":popover-open")).toBe(true);
    await expect.poll(() => trigger.getAttribute("aria-expanded")).toBe("true");
    await userEvent.click($("#overflow-item"));
    await userEvent.keyboard("{Escape}");
    expect($(".action-group-overflow-menu").matches(":popover-open")).toBe(false);
    await expect.poll(state).toBe("closed");
});

test("contextual-help: the trigger opens the panel, Escape closes it, and a press outside does too", async () => {
    show(ContextualHelpFixture);
    const trigger = $(".contextual-help-trigger");
    const panel = $(".contextual-help-panel");
    await userEvent.click(trigger);
    expect(panel.matches(":popover-open")).toBe(true);
    await expect.poll(() => trigger.getAttribute("aria-expanded")).toBe("true");
    await userEvent.keyboard("{Escape}");
    expect(panel.matches(":popover-open")).toBe(false);
    await expect.poll(state).toBe("closed");
    await userEvent.click(trigger);
    expect(panel.matches(":popover-open")).toBe(true);
    await userEvent.click($("#outside"));
    expect(panel.matches(":popover-open")).toBe(false);
    await expect.poll(state).toBe("closed");
});
