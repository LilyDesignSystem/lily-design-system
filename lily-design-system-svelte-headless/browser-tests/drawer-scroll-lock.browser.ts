// The page behind a modal drawer does not scroll (recipes/drawer/scroll-lock.html, tasks.md P85-T18), turned by a real
// mouse wheel, with the stylesheet in the recipe's own comment.
import { afterEach, expect, test } from "vitest";
import { createRawSnippet, flushSync, mount, unmount } from "svelte";
import { commands, page, userEvent } from "vitest/browser";
import recipe from "../../recipes/drawer/scroll-lock.html?raw";
import Dialog from "../components/Dialog/Dialog.svelte";
import Drawer from "../components/Drawer/Drawer.svelte";

let mounted: object | undefined;
let style: HTMLStyleElement | undefined;

afterEach(() => {
    if (mounted) unmount(mounted);
    mounted = undefined;
    style?.remove();
    document.body.innerHTML = "";
    scrollTo(0, 0);
});

const css = recipe.match(/\/\* Stylesheet \*\/([\s\S]*?)\/\* End of stylesheet \*\//)![1];

/** A tall page, scrolled down, with an open drawer, or an open dialog that is not modal (Drawer is always modal). */
async function open(modal: boolean, lock = true) {
    await page.viewport(800, 600);
    if (lock) {
        style = document.head.appendChild(document.createElement("style"));
        style.textContent = css;
    }
    const tall = document.body.appendChild(document.createElement("div"));
    tall.style.blockSize = "5000px";
    tall.textContent = "Page";
    scrollTo(0, 500);
    const width = document.documentElement.clientWidth;
    mounted = mount((modal ? Drawer : Dialog) as typeof Dialog, {
        target: document.body,
        props: {
            label: "Filters",
            open: true,
            modal,
            children: createRawSnippet(() => ({ render: () => "<button>Close</button>" })),
        } as never,
    });
    flushSync();
    expect(document.querySelector("dialog")!.matches(":modal")).toBe(modal);
    return { tall, width };
}

/** Turn the wheel over the page, and say how far the page went once it has settled. */
async function wheel(): Promise<number> {
    await userEvent.hover(document.documentElement, { position: { x: 20, y: 500 }, force: true });
    const before = scrollY;
    await commands.mouseWheel(0, 300);
    await new Promise((resolve) => setTimeout(resolve, 400));
    return scrollY - before;
}

test("the page keeps its place and its width, and the wheel does not move it", async () => {
    const { width } = await open(true);
    expect(scrollY).toBe(500);
    expect(document.documentElement.clientWidth).toBe(width);
    expect(await wheel()).toBe(0);
    unmount(mounted!);
    mounted = undefined;
    flushSync();
    expect(scrollY).toBe(500);
    expect(await wheel()).toBeGreaterThan(0);
});

test("without the rules the page behind does scroll, which is why they are there", async () => {
    await open(true, false);
    expect(await wheel()).toBeGreaterThan(0);
});

test("a dialog that is not modal leaves the page free to scroll", async () => {
    await open(false);
    expect(getComputedStyle(document.documentElement).overflowY).not.toBe("hidden");
});
