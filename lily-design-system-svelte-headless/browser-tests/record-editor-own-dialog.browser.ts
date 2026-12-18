// The record editor in a dialog the app owns, not RecordEditorDialog (tasks.md P85-T12): focus, Cancel, Escape during a
// save, a save that fails, and why a warning outside the dialog cannot be used.
import { afterEach, beforeEach, expect, test } from "vitest";
import { flushSync, mount, unmount } from "svelte";
import { userEvent } from "vitest/browser";
import Fixture from "./RecordEditorOwnDialogFixture.svelte";

let mounted: object | undefined;
let sent: object[];
let finish: (formErrors?: string) => void;

const dialog = () => document.querySelector("dialog");
const button = (name: string) =>
    [...document.querySelectorAll("button")].find((el) => el.textContent!.trim() === name)!;
const inputs = () => document.querySelectorAll<HTMLInputElement>("dialog input");

beforeEach(async () => {
    sent = [];
    const send = (patch: object) => {
        sent.push(patch);
        return new Promise<string | undefined>((resolve) => (finish = resolve));
    };
    mounted = mount(Fixture, { target: document.body, props: { send } });
    flushSync();
    button("Edit").focus();
    await userEvent.keyboard("{Enter}");
    expect(dialog()!.matches(":modal")).toBe(true);
});

afterEach(() => {
    if (mounted) unmount(mounted);
    mounted = undefined;
    document.body.innerHTML = "";
});

test("focus starts in the first field, and Cancel gives it back and keeps nothing typed", async () => {
    await expect.poll(() => document.activeElement).toBe(inputs()[0]);
    await userEvent.fill(inputs()[1], "Swansea");
    await userEvent.click(button("Cancel"));
    expect(dialog()).toBeNull();
    await expect.poll(() => document.activeElement).toBe(button("Edit"));
    expect(sent).toEqual([]);
    await userEvent.keyboard("{Enter}");
    expect(inputs()[1].value).toBe("Cardiff");
});

test("Escape closes it and gives focus back", async () => {
    await userEvent.keyboard("{Escape}");
    expect(dialog()).toBeNull();
    await expect.poll(() => document.activeElement).toBe(button("Edit"));
});

test("Escape during a save does nothing; a failed save keeps the form, its values and the dialog", async () => {
    await userEvent.fill(inputs()[1], "Swansea");
    await userEvent.keyboard("{Enter}");
    expect(sent).toEqual([{ town: "Swansea" }]);
    await userEvent.keyboard("{Escape}");
    expect(dialog()!.open).toBe(true);
    finish("Somebody else has changed this record");
    await expect
        .poll(() => dialog()!.textContent)
        .toContain("Somebody else has changed this record");
    expect(dialog()!.contains(document.activeElement)).toBe(true);
    expect(inputs()[1].value).toBe("Swansea");
    // The save has ended, so Escape closes again.
    await userEvent.keyboard("{Escape}");
    expect(dialog()).toBeNull();
});

test("a save that succeeds closes it and gives focus back", async () => {
    await userEvent.fill(inputs()[1], "Swansea");
    await userEvent.keyboard("{Enter}");
    finish();
    await expect.poll(dialog).toBeNull();
    await expect.poll(() => document.activeElement).toBe(button("Edit"));
});

test("a warning inside the dialog can be reached; one outside is under it, whatever its z-index", () => {
    const at = (el: Element) => {
        const box = el.getBoundingClientRect();
        return document.elementFromPoint((box.left + box.right) / 2, (box.top + box.bottom) / 2);
    };
    expect(at(document.querySelector("#inside")!)).toBe(document.querySelector("#inside"));
    // It covers the whole window, and the pointer meets it nowhere.
    expect(at(document.querySelector("#outside")!)).not.toBe(document.querySelector("#outside"));
});
