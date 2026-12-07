// The shared dialog contract (tasks.md P50-T31). The element never closes itself: an app does, on `lily-cancel`.
import { afterEach, test } from "vitest";

import { runPattern } from "../../shared/pattern-tester";
import { TimeoutDialog } from "./timeout-dialog.js";

if (!customElements.get("lily-timeout-dialog"))
    customElements.define("lily-timeout-dialog", TimeoutDialog);

afterEach(() => {
    document.body.innerHTML = "";
});

test("meets the dialog contract", async () => {
    document.body.innerHTML =
        '<lily-timeout-dialog title="Session about to expire"><button>Stay signed in</button></lily-timeout-dialog>';
    const root = document.body.firstElementChild as HTMLElement;
    root.addEventListener("lily-cancel", () => root.removeAttribute("open"));
    await runPattern("dialog", {
        root,
        hook: "timeout-dialog",
        open: () => root.setAttribute("open", ""),
    });
});
