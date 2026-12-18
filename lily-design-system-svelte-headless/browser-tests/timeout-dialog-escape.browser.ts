// A session warning dismissed with a real Escape, then shown again (tasks.md P86-T3): `open` follows the dialog, and the
// browser's late close event from one warning never shuts the next one.
import { afterEach, expect, test } from "vitest";
import { flushSync, mount, unmount } from "svelte";
import { userEvent } from "vitest/browser";
import Fixture from "./TimeoutDialogStackFixture.svelte";

type Page = { setOpen(value: boolean): void; isOpen(): boolean };
let mounted: Page | undefined;

afterEach(() => {
    if (mounted) unmount(mounted);
    mounted = undefined;
    document.body.innerHTML = "";
});

function show(): HTMLDialogElement {
    const target = document.body.appendChild(document.createElement("div"));
    mounted = mount(Fixture, { target }) as Page;
    flushSync();
    return target.querySelector(".timeout-dialog") as HTMLDialogElement;
}

// The close event is a task of its own; two frames are past it.
const settled = () =>
    new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));

test("Escape writes open back, and the next warning opens", async () => {
    const warning = show();
    for (let round = 0; round < 2; round += 1) {
        mounted!.setOpen(true);
        flushSync();
        expect(warning.matches(":modal")).toBe(true);
        await userEvent.keyboard("{Escape}");
        await expect.poll(() => mounted!.isOpen()).toBe(false);
        expect(warning.open).toBe(false);
    }
});

test("a warning shown again at once stays, whatever the last one's close event does", async () => {
    const warning = show();
    mounted!.setOpen(true);
    flushSync();
    mounted!.setOpen(false);
    flushSync();
    mounted!.setOpen(true);
    flushSync();
    await settled();
    expect(mounted!.isOpen()).toBe(true);
    expect(warning.matches(":modal")).toBe(true);
});
