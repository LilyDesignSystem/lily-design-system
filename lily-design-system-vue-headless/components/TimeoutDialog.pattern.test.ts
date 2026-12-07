// The shared dialog contract (tasks.md P50-T31). The warning does not write `open` back, so the test does what the
// docs ask of an app: close it when the dialog is cancelled.
import { render } from "@testing-library/vue";
import { test } from "vitest";

import { runPattern } from "../../shared/pattern-tester";
import Subject from "./TimeoutDialog.vue";

test("meets the dialog contract", async () => {
    const view = render(Subject, {
        props: { label: "Session about to expire" },
        attrs: { onCancel: () => view.rerender({ open: false }) },
        slots: { default: "<button>Stay signed in</button>" },
    });
    await runPattern("dialog", {
        root: view.container as HTMLElement,
        hook: "timeout-dialog",
        open: async () => {
            await view.rerender({ open: false });
            await view.rerender({ open: true });
        },
    });
});
