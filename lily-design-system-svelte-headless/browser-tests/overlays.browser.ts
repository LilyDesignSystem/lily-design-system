// Overlay and focus components on the native path, in a real browser (tasks.md P75-T1).
//
// Every assertion here is one jsdom cannot make: the top layer (`:modal`, `:popover-open`), an inert page behind a
// modal, light dismiss, the browser's own focus return, and `:focus-visible`.
import { type Component, flushSync, mount, unmount } from "svelte";
import { afterEach, expect, inject, test } from "vitest";
import { server, userEvent } from "vitest/browser";
import DialogFixture from "./DialogFixture.svelte";
import DropdownMenuFixture from "./DropdownMenuFixture.svelte";
import PopoverFixture from "./PopoverFixture.svelte";
import RecoveryDialogFixture from "./RecoveryDialogFixture.svelte";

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

test("the locale and time zone are the pinned ones, not the machine's", () => {
    expect(navigator.language).toBe(inject("pinnedLocale"));
    expect(0 - new Date(2026, 0, 1).getTimezoneOffset()).toBe(inject("pinnedUtcOffsetMinutes"));
});

test("dialog: opens in the top layer as a modal, and the page behind is inert", async () => {
    show(DialogFixture);
    await userEvent.click($("#opener"));
    const dialog = $("dialog");
    expect(dialog.matches(":modal")).toBe(true);
    await expect.poll(() => dialog.contains(document.activeElement)).toBe(true);

    const behind = $("#behind");
    behind.focus();
    expect(document.activeElement).not.toBe(behind);
    const box = behind.getBoundingClientRect();
    expect(document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2)).not.toBe(
        behind,
    );
});

test("dialog: Escape closes it, tells the consumer, and focus returns to the opener", async () => {
    show(DialogFixture);
    await pressEnterOn($("#opener"));
    expect(state()).toBe("open");
    await userEvent.keyboard("{Escape}");
    await expect.poll(state).toBe("closed");
    expect(document.querySelector("dialog")).toBeNull();
    await expect.poll(() => document.activeElement).toBe($("#opener"));
});

test("dialog: a button inside closes it and focus returns to the opener", async () => {
    show(DialogFixture);
    await pressEnterOn($("#opener"));
    // The dialog renders after the key press; on a slow engine the click can come first.
    await expect.poll(() => document.querySelector("#close")).not.toBeNull();
    await userEvent.click($("#close"));
    await expect.poll(state).toBe("closed");
    await expect.poll(() => document.activeElement).toBe($("#opener"));
});

test("popover: a no-script trigger opens it in the top layer and the consumer's state follows", async () => {
    show(PopoverFixture);
    const popover = $("#info");
    expect(popover.matches(":popover-open")).toBe(false);
    await userEvent.click($("#trigger"));
    expect(popover.matches(":popover-open")).toBe(true);
    await expect.poll(state).toBe("open");
});

test("popover: the consumer's state opens it", async () => {
    show(PopoverFixture);
    await userEvent.click($("#script-open"));
    await expect.poll(() => $("#info").matches(":popover-open")).toBe(true);
});

test("popover: Escape closes it and the consumer's state follows", async () => {
    show(PopoverFixture);
    await userEvent.click($("#trigger"));
    await userEvent.click($("#inside"));
    await userEvent.keyboard("{Escape}");
    expect($("#info").matches(":popover-open")).toBe(false);
    await expect.poll(state).toBe("closed");
});

test("popover: a press outside closes it (light dismiss), and a press inside does not", async () => {
    show(PopoverFixture);
    await userEvent.click($("#trigger"));
    await userEvent.click($("#inside"));
    expect($("#info").matches(":popover-open")).toBe(true);
    await userEvent.click($("#outside"));
    expect($("#info").matches(":popover-open")).toBe(false);
    await expect.poll(state).toBe("closed");
});

// WebKit's Tab skips buttons unless Option is held (the system setting), so this runs in Chromium and Firefox.
test.skipIf(server.browser === "webkit")(
    "focus-visible: the keyboard shows the focus ring's state",
    async () => {
        show(PopoverFixture);
        await userEvent.tab();
        expect(document.activeElement).toBe($("#trigger"));
        expect($("#trigger").matches(":focus-visible")).toBe(true);
    },
);

// From the keyboard, which opens on the first item; a pointer focuses the menu itself (tasks.md P85-T8).
test("dropdown-menu: opens in the top layer with focus on the first item", async () => {
    show(DropdownMenuFixture);
    const button = $(".dropdown-menu > button");
    await pressEnterOn(button);
    expect($("[role='menu']").matches(":popover-open")).toBe(true);
    await expect.poll(() => button.getAttribute("aria-expanded")).toBe("true");
    await expect.poll(() => document.activeElement?.textContent).toBe("Edit");
});

test("dropdown-menu: the arrow keys move between items and wrap", async () => {
    show(DropdownMenuFixture);
    await pressEnterOn($(".dropdown-menu > button"));
    await expect.poll(() => document.activeElement?.textContent).toBe("Edit");
    await userEvent.keyboard("{ArrowDown}");
    expect(document.activeElement?.textContent).toBe("Copy");
    await userEvent.keyboard("{End}");
    expect(document.activeElement?.textContent).toBe("Delete");
    await userEvent.keyboard("{ArrowDown}");
    expect(document.activeElement?.textContent).toBe("Edit");
});

test("dropdown-menu: a pointer opening focuses the menu, and ArrowDown reaches the first item (P85-T8)", async () => {
    show(DropdownMenuFixture);
    await userEvent.click($(".dropdown-menu > button"));
    await expect.poll(() => document.activeElement?.getAttribute("role")).toBe("menu");
    await userEvent.keyboard("{ArrowDown}");
    expect(document.activeElement?.textContent).toBe("Edit");
});

test("dropdown-menu: Escape closes it and focus returns to the menu button", async () => {
    show(DropdownMenuFixture);
    const button = $(".dropdown-menu > button");
    await pressEnterOn(button);
    await expect.poll(() => document.activeElement?.textContent).toBe("Edit");
    await userEvent.keyboard("{Escape}");
    expect($("[role='menu']").matches(":popover-open")).toBe(false);
    await expect.poll(state).toBe("closed");
    await expect.poll(() => button.getAttribute("aria-expanded")).toBe("false");
    await expect.poll(() => document.activeElement).toBe(button);
});

// A recovery dialog above a form in a dialog (tasks.md P85-T20, from the Roadmaps integration), in all three engines.
test("recovery dialog above a form: on top, the form inert; the first Escape closes it alone, the second the form", async () => {
    show(RecoveryDialogFixture);
    await pressEnterOn($("#opener"));
    await expect
        .poll(() => $("dialog[aria-label='Edit member']").contains(document.activeElement))
        .toBe(true);
    await pressEnterOn($("#save"));
    const recovery = $("dialog[aria-label='Saving failed']");
    await expect.poll(() => recovery.contains(document.activeElement)).toBe(true);
    expect(recovery.matches(":modal")).toBe(true);
    // The form beneath and the page are inert while the recovery dialog is on top: neither script nor Tab reaches them.
    // WebKit does not make a modal dialog beneath another one inert (its own field takes focus), which is the gap in
    // tasks.md P85-T22; this records it, so the test fails when WebKit changes. WebKit's Tab also stops only on text
    // fields by default, and past the last one it leaves focus on the body.
    const webkit =
        /AppleWebKit/.test(navigator.userAgent) && !/Chrome|Firefox/.test(navigator.userAgent);
    $("#name").focus();
    expect(document.activeElement?.id === "name").toBe(webkit);
    $("#retry").focus();
    const form = $("dialog[aria-label='Edit member']");
    for (let step = 0; step < 4; step++) {
        await userEvent.tab();
        if (webkit) break;
        expect(form.contains(document.activeElement)).toBe(false);
        expect(["opener", "close-form"]).not.toContain(document.activeElement?.id);
    }
    $("#retry").focus();
    await userEvent.keyboard("{Escape}");
    await expect.poll(state).toBe("form -");
    await expect.poll(() => document.activeElement?.id).toBe("save");
    await userEvent.keyboard("{Escape}");
    await expect.poll(state).toBe("- -");
    await expect.poll(() => document.activeElement?.id).toBe("opener");
});

// The outcome a user sees. The browser alone gives it here, because the opener is on the inert page and cannot take
// focus; the unit tests (Dialog.test.ts, late-close.test.ts) are what fail without the fix in modal.ts.
test("recovery dialog above a form: closing the form beneath leaves focus in the recovery dialog", async () => {
    show(RecoveryDialogFixture);
    await pressEnterOn($("#opener"));
    await pressEnterOn($("#save"));
    const recovery = $("dialog[aria-label='Saving failed']");
    await expect.poll(() => recovery.contains(document.activeElement)).toBe(true);
    $("#retry").focus();
    $("#close-form").click();
    flushSync();
    await expect.poll(state).toBe("- recovery");
    expect(document.activeElement?.id).toBe("retry");
    expect(recovery.matches(":modal")).toBe(true);
});
