// A dropdown menu under every reference theme (tasks.md P87-T15, the Roadmaps tracker): the popup is the menu box and opens
// under its button, not in the middle of the viewport, and the wrapper round the button draws no box of its own.
import { afterEach, expect, test } from "vitest";
import { flushSync, mount, unmount } from "svelte";
import { userEvent } from "vitest/browser";
import DropdownMenu from "../components/DropdownMenu/DropdownMenu.svelte";
import { createRawSnippet } from "svelte";

const themes = import.meta.glob("../../themes/*.css", {
    query: "?raw",
    import: "default",
    eager: true,
}) as Record<string, string>;

let mounted: Record<string, unknown> | undefined;
let style: HTMLStyleElement | undefined;
afterEach(() => {
    if (mounted) unmount(mounted);
    mounted = undefined;
    style?.remove();
    document.body.innerHTML = "";
});

const names = Object.keys(themes).sort();

test("every theme is loaded", () => {
    expect(names.length).toBe(67);
});

test.each(names)("%s: the popup opens under its button and is the menu box", async (path) => {
    style = document.createElement("style");
    style.textContent = themes[path];
    document.head.append(style);
    const target = document.createElement("div");
    target.style.cssText = "padding: 300px 0 0 200px";
    document.body.append(target);
    mounted = mount(DropdownMenu, {
        target,
        props: {
            label: "Actions",
            children: createRawSnippet(() => ({
                render: () => '<div><button role="menuitem" tabindex="-1">Edit</button></div>',
            })),
        },
    });
    flushSync();
    const wrapper = target.querySelector(".dropdown-menu") as HTMLElement;
    const button = target.querySelector(".dropdown-menu-trigger") as HTMLElement;
    const popup = target.querySelector(".dropdown-menu-popup") as HTMLElement;
    await userEvent.click(button);
    expect(popup.matches(":popover-open")).toBe(true);
    const b = button.getBoundingClientRect();
    const p = popup.getBoundingClientRect();
    // Under the button (or above it, if it flipped), beside its start edge.
    const below = Math.abs(p.top - b.bottom) <= 12;
    const above = Math.abs(p.bottom - b.top) <= 12;
    expect(below || above, `popup at ${p.top},${p.left}; button at ${b.top},${b.left}`).toBe(true);
    expect(Math.abs(p.left - b.left) <= 12 || Math.abs(p.right - b.right) <= 12).toBe(true);
    // The box is on the popup, not on the wrapper round the button.
    expect(getComputedStyle(wrapper).borderTopStyle).toBe("none");
    expect(getComputedStyle(wrapper).boxShadow).toBe("none");
    expect(getComputedStyle(popup).borderTopStyle).not.toBe("none");
});

// The Nunjucks macro's shape: the consumer's own button and the menu alone, as .dropdown-menu with role="menu".
test.each(names)(
    "%s: a Nunjucks-shaped menu opens under its button and is the menu box",
    async (path) => {
        style = document.createElement("style");
        style.textContent = themes[path];
        document.head.append(style);
        document.body.innerHTML = `
        <div style="padding: 300px 0 0 200px">
            <button type="button" id="file" aria-haspopup="true" aria-controls="file-menu" popovertarget="file-menu">File</button>
            <div class="dropdown-menu" role="menu" tabindex="-1" aria-label="File" id="file-menu" popover="auto">
                <button role="menuitem" tabindex="-1">Open</button>
            </div>
        </div>`;
        const button = document.getElementById("file")!;
        const menu = document.getElementById("file-menu")!;
        await userEvent.click(button);
        expect(menu.matches(":popover-open")).toBe(true);
        const b = button.getBoundingClientRect();
        const p = menu.getBoundingClientRect();
        const below = Math.abs(p.top - b.bottom) <= 12;
        const above = Math.abs(p.bottom - b.top) <= 12;
        expect(below || above, `menu at ${p.top},${p.left}; button at ${b.top},${b.left}`).toBe(
            true,
        );
        expect(getComputedStyle(menu).borderTopStyle).not.toBe("none");
    },
);
