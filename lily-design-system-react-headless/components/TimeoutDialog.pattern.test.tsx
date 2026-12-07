// The shared dialog contract (tasks.md P50-T31). The warning does not write `open` back, so the test does what the
// docs ask of an app: close it when the dialog is cancelled.
import { act, render } from "@testing-library/react";
import { test } from "vitest";

import { runPattern } from "../../shared/pattern-tester";
import Subject from "./TimeoutDialog";

test("meets the dialog contract", async () => {
    const view = (open: boolean) => (
        <Subject
            label="Session about to expire"
            open={open}
            onCancel={() => rerender(view(false))}
        >
            <button>Stay signed in</button>
        </Subject>
    );
    const { container, rerender } = render(view(false));
    await runPattern("dialog", {
        root: container,
        hook: "timeout-dialog",
        act: (run) => act(run),
        open: () => {
            rerender(view(false));
            rerender(view(true));
        },
    });
});
