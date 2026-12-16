// TimeoutDialog above another modal, in a real browser (tasks.md P87-T14): the warning is the top modal while open, the
// modal beneath is not, and closing the warning puts focus back in the modal beneath.
import { afterEach, expect, test } from "vitest";
import { flushSync, mount, unmount } from "svelte";
import { isTopModal, modalDialog } from "../components/Dialog/modal";
import Fixture from "./TimeoutDialogStackFixture.svelte";

let mounted: { setOpen(value: boolean): void } | undefined;

afterEach(() => {
    if (mounted) unmount(mounted);
    mounted = undefined;
    document.body.innerHTML = "";
});

test("the warning sits on top of a form dialog and gives focus back to it", () => {
    const form = document.createElement("dialog");
    form.innerHTML = '<input aria-label="Name">';
    document.body.append(form);
    const lower = modalDialog(form, true);
    const input = form.querySelector("input")!;
    input.focus();

    const target = document.createElement("div");
    document.body.append(target);
    mounted = mount(Fixture, { target }) as { setOpen(value: boolean): void };
    flushSync();
    const warning = target.querySelector(".timeout-dialog") as HTMLDialogElement;
    mounted.setOpen(true);
    flushSync();
    expect(warning.matches(":modal")).toBe(true);
    expect(isTopModal(warning)).toBe(true);
    expect(isTopModal(form)).toBe(false);
    expect(warning.contains(document.activeElement)).toBe(true);

    mounted.setOpen(false);
    flushSync();
    expect(isTopModal(form)).toBe(true);
    expect(document.activeElement).toBe(input);
    lower.destroy();
});
