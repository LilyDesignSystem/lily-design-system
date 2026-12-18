// A Lily modal written inside a part of the page that another library has hidden (tasks.md P85-T18). The browser lifts a
// modal out of an inert ancestor, so it works; it cannot lift it out of display: none, and aria-hidden is inherited. So the
// docs tell the consumer to render the dialog outside that part.
import { afterEach, expect, test } from "vitest";
import { createRawSnippet, flushSync, mount, unmount } from "svelte";
import { commands, userEvent } from "vitest/browser";
import Dialog from "../components/Dialog/Dialog.svelte";

let mounted: object | undefined;
afterEach(() => {
    if (mounted) unmount(mounted);
    mounted = undefined;
    document.body.innerHTML = "";
});

function openIn(attribute: string, value = ""): HTMLDialogElement {
    const root = document.body.appendChild(document.createElement("main"));
    root.setAttribute(attribute, value);
    mounted = mount(Dialog, {
        target: root,
        props: {
            label: "Edit",
            open: true,
            children: createRawSnippet(() => ({
                render: () => "<p><button>One</button><button>Two</button></p>",
            })),
        },
    });
    flushSync();
    return root.querySelector("dialog")!;
}

test("inside an inert part it is a working modal: it takes focus and presses", async () => {
    const dialog = openIn("inert");
    expect(dialog.matches(":modal")).toBe(true);
    const [one, two] = dialog.querySelectorAll("button");
    expect(document.activeElement).toBe(one);
    two.focus();
    expect(document.activeElement).toBe(two);
    // A real press: `force` because Playwright refuses to click anything under an inert element, modal or not.
    let presses = 0;
    one.addEventListener("click", () => (presses += 1));
    await userEvent.hover(one, { force: true });
    await commands.mouseDown();
    await commands.mouseUp();
    expect(presses).toBe(1);
});

test("inside display: none it is open but not drawn", () => {
    const dialog = openIn("style", "display: none");
    expect(dialog.matches(":modal")).toBe(true);
    expect(dialog.checkVisibility()).toBe(false);
});
