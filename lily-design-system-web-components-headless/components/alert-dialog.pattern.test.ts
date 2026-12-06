import { afterEach, test } from "vitest";

import { runPattern } from "../../shared/pattern-tester";
import { AlertDialog } from "./alert-dialog.js";

if (!customElements.get("lily-alert-dialog"))
    customElements.define("lily-alert-dialog", AlertDialog);

afterEach(() => {
    document.body.innerHTML = "";
});

test("meets the dialog contract, as an alert dialog", async () => {
    document.body.innerHTML = '<lily-alert-dialog title="Are you sure?"></lily-alert-dialog>';
    const root = document.body.firstElementChild as HTMLElement;
    await runPattern("dialog", {
        root,
        hook: "alert-dialog",
        open: () => root.setAttribute("open", ""),
    });
});
