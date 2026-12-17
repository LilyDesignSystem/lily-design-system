// Overlay and focus components on the native path, in a real browser (tasks.md P75-T1), as in the Svelte catalog.
//
// Every assertion here is one jsdom cannot make: the top layer (`:modal`, `:popover-open`), an inert page behind a
// modal, light dismiss, the browser's own focus return, and `:focus-visible`.
import { createElement, type FunctionComponent } from "react";
import { flushSync } from "react-dom";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, expect, inject, test } from "vitest";
import { server, userEvent } from "vitest/browser";
import { DialogPage, PopoverPage, DropdownMenuPage } from "./fixtures";

let root: Root | undefined;
let host: HTMLElement | undefined;

function show(page: FunctionComponent): void {
    host = document.body.appendChild(document.createElement("div"));
    root = createRoot(host);
    flushSync(() => root!.render(createElement(page)));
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

afterEach(() => {
    root?.unmount();
    host?.remove();
    root = undefined;
    host = undefined;
    (document.activeElement as HTMLElement | null)?.blur();
});

test("the locale and time zone are the pinned ones, not the machine's", () => {
    expect(navigator.language).toBe(inject("pinnedLocale"));
    expect(0 - new Date(2026, 0, 1).getTimezoneOffset()).toBe(inject("pinnedUtcOffsetMinutes"));
});

test("dialog: opens in the top layer as a modal, and the page behind is inert", async () => {
    show(DialogPage);
    await userEvent.click($("#opener"));
    const dialog = $("dialog");
    await expect.poll(() => dialog.matches(":modal")).toBe(true);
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
    show(DialogPage);
    await pressEnterOn($("#opener"));
    expect(state()).toBe("open");
    await userEvent.keyboard("{Escape}");
    await expect.poll(state).toBe("closed");
    expect(document.querySelector("dialog")).toBeNull();
    await expect.poll(() => document.activeElement).toBe($("#opener"));
});

test("dialog: a button inside closes it and focus returns to the opener", async () => {
    show(DialogPage);
    await pressEnterOn($("#opener"));
    // The dialog renders after the key press; on a slow engine the click can come first.
    await expect.poll(() => document.querySelector("#close")).not.toBeNull();
    await userEvent.click($("#close"));
    await expect.poll(state).toBe("closed");
    await expect.poll(() => document.activeElement).toBe($("#opener"));
});

test("popover: a no-script trigger opens it in the top layer and the consumer's state follows", async () => {
    show(PopoverPage);
    const popover = $("#info");
    await expect.poll(() => popover.matches(":popover-open")).toBe(false);
    await userEvent.click($("#trigger"));
    await expect.poll(() => popover.matches(":popover-open")).toBe(true);
    await expect.poll(state).toBe("open");
});

test("popover: the consumer's state opens it", async () => {
    show(PopoverPage);
    await userEvent.click($("#script-open"));
    await expect.poll(() => $("#info").matches(":popover-open")).toBe(true);
});

test("popover: Escape closes it and the consumer's state follows", async () => {
    show(PopoverPage);
    await userEvent.click($("#trigger"));
    await userEvent.click($("#inside"));
    await userEvent.keyboard("{Escape}");
    await expect.poll(() => $("#info").matches(":popover-open")).toBe(false);
    await expect.poll(state).toBe("closed");
});

test("popover: a press outside closes it (light dismiss), and a press inside does not", async () => {
    show(PopoverPage);
    await userEvent.click($("#trigger"));
    await userEvent.click($("#inside"));
    await expect.poll(() => $("#info").matches(":popover-open")).toBe(true);
    await userEvent.click($("#outside"));
    await expect.poll(() => $("#info").matches(":popover-open")).toBe(false);
    await expect.poll(state).toBe("closed");
});

// WebKit's Tab skips buttons unless Option is held (the system setting), so this runs in Chromium and Firefox.
test.skipIf(server.browser === "webkit")(
    "focus-visible: the keyboard shows the focus ring's state",
    async () => {
        show(PopoverPage);
        await userEvent.tab();
        expect(document.activeElement).toBe($("#trigger"));
        expect($("#trigger").matches(":focus-visible")).toBe(true);
    },
);

// From the keyboard, which opens on the first item; a pointer focuses the menu itself (tasks.md P85-T8).
test("dropdown-menu: opens in the top layer with focus on the first item", async () => {
    show(DropdownMenuPage);
    const button = $(".dropdown-menu > button");
    await pressEnterOn(button);
    await expect.poll(() => $("[role='menu']").matches(":popover-open")).toBe(true);
    await expect.poll(() => button.getAttribute("aria-expanded")).toBe("true");
    await expect.poll(() => document.activeElement?.textContent).toBe("Edit");
});

test("dropdown-menu: the arrow keys move between items and wrap", async () => {
    show(DropdownMenuPage);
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
    show(DropdownMenuPage);
    await userEvent.click($(".dropdown-menu > button"));
    await expect.poll(() => document.activeElement?.getAttribute("role")).toBe("menu");
    await userEvent.keyboard("{ArrowDown}");
    expect(document.activeElement?.textContent).toBe("Edit");
});

// In WebKit a click never focuses the button, so the browser's own return left focus on the closed menu; the component
// focuses its trigger itself (tasks.md P96-T26, P96-T35).
test("dropdown-menu: after a pointer opening, Escape puts focus on the menu button", async () => {
    show(DropdownMenuPage);
    const button = $(".dropdown-menu > button");
    await userEvent.click(button);
    await expect.poll(() => document.activeElement?.getAttribute("role")).toBe("menu");
    await userEvent.keyboard("{Escape}");
    await expect.poll(() => $("[role='menu']").matches(":popover-open")).toBe(false);
    await expect.poll(() => document.activeElement).toBe(button);
});

test("dropdown-menu: a chosen item closes it and focus returns to the menu button", async () => {
    show(DropdownMenuPage);
    const button = $(".dropdown-menu > button");
    await userEvent.click(button);
    await expect.poll(() => document.activeElement?.getAttribute("role")).toBe("menu");
    await userEvent.click($("[role='menuitem']"));
    await expect.poll(() => $("[role='menu']").matches(":popover-open")).toBe(false);
    await expect.poll(() => document.activeElement).toBe(button);
});

test("dropdown-menu: Escape closes it and focus returns to the menu button", async () => {
    show(DropdownMenuPage);
    const button = $(".dropdown-menu > button");
    await pressEnterOn(button);
    await expect.poll(() => document.activeElement?.textContent).toBe("Edit");
    await userEvent.keyboard("{Escape}");
    await expect.poll(() => $("[role='menu']").matches(":popover-open")).toBe(false);
    await expect.poll(state).toBe("closed");
    await expect.poll(() => button.getAttribute("aria-expanded")).toBe("false");
    await expect.poll(() => document.activeElement).toBe(button);
});
