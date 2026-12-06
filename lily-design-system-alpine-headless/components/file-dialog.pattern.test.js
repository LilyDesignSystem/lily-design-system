// The shared dialog contract against the shipped snippet (tasks.md P50-T25).
import { it } from "vitest";
import { runPattern } from "../../shared/pattern-tester";
import { mount, tick } from "../test/mount.js";

it("meets the dialog contract, as a file dialog", async () => {
    await mount("file-dialog");
    const root = document.body;
    root.querySelector("dialog").setAttribute("aria-label", "Settings");
    await runPattern("dialog", {
        root,
        hook: "file-dialog",
        settle: tick,
        open: () => root.querySelector(".file-dialog-trigger").click(),
    });
});
