// @vitest-environment jsdom
// The shared dialog contract against the macro's markup (tasks.md P50-T31). The page opens it with showModal(), as
// widget-init.js does, and closes it on cancel.
import { it } from "vitest";
import { runPattern } from "../../../shared/pattern-tester";
import { render } from "../../test/render.js";

it("meets the dialog contract", async () => {
    document.body.innerHTML = render("slide-out-drawer", { label: "Settings", modal: true }).html;
    const dialog = document.querySelector("dialog");
    dialog.addEventListener("cancel", () => dialog.close());
    await runPattern("dialog", {
        root: document.body,
        hook: "slide-out-drawer",
        open: () => dialog.showModal(),
    });
});
