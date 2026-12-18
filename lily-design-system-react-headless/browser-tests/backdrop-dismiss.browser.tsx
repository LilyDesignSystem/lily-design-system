// closeOnBackdrop in a real browser (tasks.md P85-T16), as in the Svelte catalog: the click lands on the ::backdrop, which
// jsdom has no layout for. A click outside the box closes the dialog and focus goes back to the opener; one inside does not.
import { useState } from "react";
import { flushSync } from "react-dom";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, expect, test } from "vitest";
import { userEvent } from "vitest/browser";
import Dialog from "../components/Dialog";

let root: Root | undefined;
let host: HTMLElement | undefined;
const $ = (selector: string) => document.querySelector<HTMLElement>(selector);

afterEach(() => {
    root?.unmount();
    host?.remove();
});

function Page() {
    const [open, setOpen] = useState(false);
    return (
        <>
            <button
                id="opener"
                onClick={() => setOpen(true)}
            >
                Filters
            </button>
            <Dialog
                label="Filters"
                open={open}
                onChange={setOpen}
                closeOnBackdrop
            >
                <button id="inside">Apply</button>
            </Dialog>
        </>
    );
}

async function openDialog() {
    host = document.body.appendChild(document.createElement("div"));
    root = createRoot(host);
    flushSync(() => root!.render(<Page />));
    $("#opener")!.focus();
    await userEvent.keyboard("{Enter}");
    await expect.poll(() => $("dialog")?.matches(":modal")).toBe(true);
}

test("a click on the backdrop closes it and focus returns to the opener", async () => {
    await openDialog();
    // The page behind is covered by the backdrop, so the click at the corner reaches the dialog.
    await userEvent.click(document.body, { position: { x: 2, y: 2 }, force: true });
    await expect.poll(() => $("dialog")).toBeNull();
    expect(document.activeElement).toBe($("#opener"));
});

test("a click inside the dialog leaves it open", async () => {
    await openDialog();
    await userEvent.click($("#inside")!);
    expect($("dialog")!.matches(":modal")).toBe(true);
});
