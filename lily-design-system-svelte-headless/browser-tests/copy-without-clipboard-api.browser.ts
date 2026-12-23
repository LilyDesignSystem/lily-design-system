// The data grid's copy button where there is no `navigator.clipboard`, as on a page served over plain HTTP (tasks.md P99-T2).
// In a modal dialog the copy used to take nothing and be announced as done, leaving the last text on the clipboard; on the
// page it dropped focus. The clipboard is read back by pasting. The component is the helper package's own.
import { afterEach, beforeEach, expect, test } from "vitest";
import { userEvent } from "vitest/browser";
import { mount, unmount } from "svelte";
import DataGrid from "../../lily-design-system-svelte-data-grid/DataGrid.svelte";

let app: Record<string, unknown> | undefined;
beforeEach(() => {
    Object.defineProperty(navigator, "clipboard", { value: undefined, configurable: true });
});
afterEach(async () => {
    if (app) await unmount(app);
    app = undefined;
    document.body.innerHTML = "";
    delete (navigator as unknown as { clipboard?: unknown }).clipboard;
});

/** A grid with one patient, its copy button pressed with the keyboard. Returns the button. */
async function copyFrom(target: HTMLElement, name: string): Promise<HTMLElement> {
    app = mount(DataGrid, {
        target,
        props: {
            label: "Patients",
            columns: [{ id: "name", header: "Name" }],
            rows: [{ name }],
            messages: {
                copy: "Copy",
                copyAnnouncement: (rows: number) => `Copied: ${rows}`,
                copyFailed: "Not copied",
            },
        },
    });
    const button = target.querySelector<HTMLElement>('[data-grid-export-format="copy"]')!;
    button.focus();
    await userEvent.keyboard("{Enter}");
    await expect.poll(() => target.textContent).toMatch(/Copied: 1|Not copied/);
    return button;
}

async function pasted(): Promise<string> {
    const sink = document.createElement("textarea");
    document.body.append(sink);
    sink.focus();
    await userEvent.paste();
    await expect.poll(() => sink.value).not.toBe("");
    return sink.value;
}

test("on the page: the rows are on the clipboard, and focus stays on the button", async () => {
    const target = document.body.appendChild(document.createElement("div"));
    const button = await copyFrom(target, "Ann Page");
    expect(target.textContent).toContain("Copied: 1");
    expect(document.activeElement).toBe(button);
    expect(await pasted()).toContain("Ann Page");
});

test("in a modal dialog: the same, and never the text that was copied before", async () => {
    const before = document.body.appendChild(document.createElement("div"));
    await copyFrom(before, "Bo Earlier");
    await unmount(app!);
    const dialog = document.body.appendChild(document.createElement("dialog"));
    dialog.showModal();
    const button = await copyFrom(dialog, "Cy Modal");
    expect(dialog.textContent).toContain("Copied: 1");
    expect(document.activeElement).toBe(button);
    dialog.close();
    const text = await pasted();
    expect(text).toContain("Cy Modal");
    expect(text).not.toContain("Bo Earlier");
});
