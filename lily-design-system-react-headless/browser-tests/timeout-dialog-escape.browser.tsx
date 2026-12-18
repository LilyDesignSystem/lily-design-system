// A session warning dismissed with a real Escape, then shown again (tasks.md P86-T3): the app hears of it, and the
// browser's late close event from one warning never shuts the next one.
import { useState } from "react";
import { flushSync } from "react-dom";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, expect, test } from "vitest";
import { userEvent } from "vitest/browser";
import TimeoutDialog from "../components/TimeoutDialog";

let root: Root | undefined;
let setOpen: (open: boolean) => void;
let isOpen = false;

function Page() {
    const [open, set] = useState(false);
    setOpen = (value) => flushSync(() => set(value));
    isOpen = open;
    return (
        <TimeoutDialog
            label="Session about to expire"
            open={open}
            onChange={set}
        >
            <button type="button">Stay signed in</button>
        </TimeoutDialog>
    );
}

function show(): HTMLDialogElement {
    const host = document.body.appendChild(document.createElement("div"));
    root = createRoot(host);
    flushSync(() => root!.render(<Page />));
    return host.querySelector("dialog")!;
}

afterEach(() => {
    root?.unmount();
    root = undefined;
    document.body.innerHTML = "";
});

// The close event is a task of its own; two frames are past it.
const settled = () =>
    new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));

test("Escape is reported, and the next warning opens", async () => {
    const warning = show();
    for (let round = 0; round < 2; round += 1) {
        setOpen(true);
        await expect.poll(() => warning.matches(":modal")).toBe(true);
        await userEvent.keyboard("{Escape}");
        await expect.poll(() => isOpen).toBe(false);
        expect(warning.open).toBe(false);
    }
});

test("a warning shown again at once stays, whatever the last one's close event does", async () => {
    const warning = show();
    setOpen(true);
    await expect.poll(() => warning.matches(":modal")).toBe(true);
    setOpen(false);
    await expect.poll(() => warning.open).toBe(false);
    setOpen(true);
    await settled();
    expect(isOpen).toBe(true);
    expect(warning.matches(":modal")).toBe(true);
});
