// closeOnBackdrop in a real browser (tasks.md P85-T16): the click lands on the ::backdrop, which jsdom has no layout
// for. A click outside the box closes the dialog and focus goes back to the opener; a click inside does not.
import { flushSync, mount, unmount } from "svelte";
import { afterEach, expect, test } from "vitest";
import { userEvent } from "vitest/browser";
import BackdropDialogFixture from "./BackdropDialogFixture.svelte";

let mounted: Record<string, unknown> | undefined;
const $ = (selector: string) => document.querySelector<HTMLElement>(selector)!;

afterEach(async () => {
    if (mounted) await unmount(mounted);
    mounted = undefined;
});

async function openDialog() {
    $("#opener").focus();
    await userEvent.keyboard("{Enter}");
    flushSync();
    expect($("dialog").matches(":modal")).toBe(true);
}

test("a click on the backdrop closes it and focus returns to the opener", async () => {
    mounted = mount(BackdropDialogFixture, { target: document.body, props: {} });
    await openDialog();
    // The page behind is covered by the backdrop, so the click at the corner reaches the dialog.
    await userEvent.click(document.body, { position: { x: 2, y: 2 }, force: true });
    flushSync();
    await expect.poll(() => $("#state").textContent).toBe("closed");
    expect(document.activeElement).toBe($("#opener"));
});

test("a click inside the dialog leaves it open", async () => {
    mounted = mount(BackdropDialogFixture, { target: document.body, props: {} });
    await openDialog();
    await userEvent.click($("#inside"));
    flushSync();
    expect($("#state").textContent).toBe("open");
});
