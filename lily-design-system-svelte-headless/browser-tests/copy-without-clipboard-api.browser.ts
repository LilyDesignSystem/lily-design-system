// Copying where there is no `navigator.clipboard`, as on a page served over plain HTTP (tasks.md P99-T2): the fallback behind
// the copy button of the data grid, calendar, Gantt chart and kanban board. In a modal dialog the copy used to take nothing
// and return true, leaving the last text on the clipboard; on the page it dropped focus. The clipboard is read back by pasting.
//
// It calls the shared module itself: CI's headless job installs none of the helper packages that carry it.
import { afterEach, beforeEach, expect, test } from "vitest";
import { userEvent } from "vitest/browser";
import { copyToClipboard } from "../../shared/export-data";

beforeEach(() => {
    Object.defineProperty(navigator, "clipboard", { value: undefined, configurable: true });
});
afterEach(() => {
    document.body.innerHTML = "";
    delete (navigator as unknown as { clipboard?: unknown }).clipboard;
});

/** Presses a copy button in `target` with the keyboard. Returns what the copy said, and whether focus stayed. */
async function copyFrom(target: HTMLElement, text: string) {
    const button = target.appendChild(document.createElement("button"));
    button.textContent = "Copy";
    let result: boolean | undefined;
    button.onclick = async () => {
        result = await copyToClipboard(text);
    };
    button.focus();
    await userEvent.keyboard("{Enter}");
    await expect.poll(() => result).toBeDefined();
    return { result, focusKept: document.activeElement === button };
}

async function pasted(): Promise<string> {
    const sink = document.body.appendChild(document.createElement("textarea"));
    sink.focus();
    await userEvent.paste();
    await expect.poll(() => sink.value).not.toBe("");
    return sink.value;
}

test("on the page: the text is on the clipboard, and focus stays on the button", async () => {
    expect(await copyFrom(document.body, "Ann Page")).toEqual({ result: true, focusKept: true });
    expect(await pasted()).toBe("Ann Page");
});

test("in a modal dialog: the same, and never the text that was copied before", async () => {
    await copyFrom(document.body, "Bo Earlier");
    const dialog = document.body.appendChild(document.createElement("dialog"));
    dialog.showModal();
    expect(await copyFrom(dialog, "Cy Modal")).toEqual({ result: true, focusKept: true });
    dialog.close();
    expect(await pasted()).toBe("Cy Modal");
});
