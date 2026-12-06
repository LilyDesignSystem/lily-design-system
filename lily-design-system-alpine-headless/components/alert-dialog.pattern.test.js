// The shared dialog contract against the shipped snippet (tasks.md P50-T25).
import { it } from "vitest";
import { runPattern } from "../../shared/pattern-tester";
import { mount, tick } from "../test/mount.js";

it("meets the dialog contract, as an alert dialog", async () => {
    await mount("alert-dialog");
    const root = document.body;
    root.querySelector("dialog").setAttribute("aria-label", "Settings");
    await runPattern("dialog", {
        root,
        hook: "alert-dialog",
        settle: tick,
        open: () => root.querySelector(".alert-dialog-trigger").click(),
    });
});
