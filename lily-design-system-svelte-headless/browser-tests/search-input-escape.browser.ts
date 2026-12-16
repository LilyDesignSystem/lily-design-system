// SearchInput in a modal <dialog> in a real browser (the Roadmaps tracker, 2026-12-16): the first Escape clears the text and
// the dialog stays open, the second closes it. Natively Firefox does not clear a search field on Escape, and a browser that
// does may still close the dialog on that same key.
import { flushSync, mount, unmount } from "svelte";
import { afterEach, expect, test } from "vitest";
import { userEvent } from "vitest/browser";
import SearchInput from "../components/SearchInput/SearchInput.svelte";

let mounted: Record<string, unknown> | undefined;
let dialog: HTMLDialogElement | undefined;

afterEach(() => {
    if (mounted) unmount(mounted);
    mounted = undefined;
    dialog?.remove();
});

test("in a modal dialog, Escape clears the search first, then closes the dialog", async () => {
    dialog = document.createElement("dialog");
    document.body.append(dialog);
    const values: string[] = [];
    mounted = mount(SearchInput, {
        target: dialog,
        props: {
            label: "Filter roadmaps",
            oninput: (e: Event) => values.push((e.currentTarget as HTMLInputElement).value),
        },
    });
    flushSync();
    dialog.showModal();
    const input = dialog.querySelector("input")!;
    input.focus();
    await userEvent.keyboard("ward");
    expect(input.value).toBe("ward");
    await userEvent.keyboard("{Escape}");
    expect(input.value).toBe("");
    expect(values.at(-1)).toBe("");
    expect(dialog.open).toBe(true);
    expect(document.activeElement).toBe(input);
    await userEvent.keyboard("{Escape}");
    expect(dialog.open).toBe(false);
});
