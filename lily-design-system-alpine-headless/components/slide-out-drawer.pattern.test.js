// The shared dialog contract against the shipped snippet (tasks.md P50-T25).
import { it } from "vitest";
import { runPattern } from "../../shared/pattern-tester";
import { mount, tick } from "../test/mount.js";

it("meets the dialog contract, as a slide-out drawer", async () => {
    await mount("slide-out-drawer");
    const root = document.body;
    root.querySelector("dialog").setAttribute("aria-label", "Settings");
    await runPattern("dialog", {
        root,
        hook: "slide-out-drawer",
        settle: tick,
        open: () => root.querySelector(".slide-out-drawer-trigger").click(),
    });
});
