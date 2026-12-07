// The shared dialog contract against the shipped snippet (tasks.md P50-T31). The page opens it with showModal() and
// closes it on cancel.
import { it } from "vitest";
import { runPattern } from "../../shared/pattern-tester";
import { mount, tick } from "../test/mount.js";

it("meets the dialog contract", async () => {
    await mount("timeout-dialog");
    const dialog = document.querySelector("dialog");
    dialog.setAttribute("aria-label", "Session about to expire");
    dialog.addEventListener("cancel", () => dialog.close());
    await runPattern("dialog", {
        root: document.body,
        hook: "timeout-dialog",
        settle: tick,
        open: () => dialog.showModal(),
    });
});
