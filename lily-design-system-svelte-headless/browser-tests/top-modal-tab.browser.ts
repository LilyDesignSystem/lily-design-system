// Keyboard navigation stays out of the modal beneath (the Roadmaps tracker, "Keep keyboard navigation in the top modal";
// tasks.md P87-T14). A session warning opens above a half-filled form dialog; Tab and Shift+Tab from either end of the
// warning never land in the form, the page, or anything under the warning. Real key presses, every engine. The browser's
// own Tab behaviour at the ends (to its chrome, or round again) is kept, as decided on 2026-12-16 (no script Tab trap).
import { afterEach, expect, test } from "vitest";
import { flushSync, mount, unmount } from "svelte";
import { userEvent } from "vitest/browser";
import { modalDialog } from "../components/Dialog/modal";
import Fixture from "./TimeoutDialogStackFixture.svelte";

let mounted: { setOpen(value: boolean): void } | undefined;
afterEach(() => {
    if (mounted) unmount(mounted);
    mounted = undefined;
    document.body.innerHTML = "";
});

function setup() {
    document.body.innerHTML = '<input aria-label="Page search" id="page">';
    const form = document.createElement("dialog");
    form.innerHTML =
        '<input aria-label="Short name" id="name" value="Ap GIG"><input aria-label="Details" id="details">';
    document.body.append(form);
    const lower = modalDialog(form, true);
    (document.getElementById("details") as HTMLInputElement).focus();
    const target = document.createElement("div");
    document.body.append(target);
    mounted = mount(Fixture, { target }) as { setOpen(value: boolean): void };
    mounted.setOpen(true);
    flushSync();
    const warning = target.querySelector(".timeout-dialog") as HTMLDialogElement;
    return { form, warning, lower };
}

const outside = (form: HTMLElement) =>
    form.contains(document.activeElement) || document.activeElement?.id === "page";

test("Shift+Tab and Tab from the warning never reach the form beneath or the page", async () => {
    const { form, warning, lower } = setup();
    expect(warning.matches(":modal")).toBe(true);
    for (let i = 0; i < 4; i++) {
        await userEvent.tab({ shift: true });
        expect(outside(form)).toBe(false);
    }
    for (let i = 0; i < 4; i++) {
        await userEvent.tab();
        expect(outside(form)).toBe(false);
    }
    // Closing the warning gives the form its focus back, on the field the person was in.
    mounted!.setOpen(false);
    flushSync();
    expect(document.activeElement?.id).toBe("details");
    lower.destroy();
});
