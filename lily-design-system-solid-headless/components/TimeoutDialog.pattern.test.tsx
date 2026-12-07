// The shared dialog contract (tasks.md P50-T31). The warning does not write `open` back, so the test does what the
// docs ask of an app: close it when the dialog is cancelled.
import { render } from "@solidjs/testing-library";
import { createSignal, flush } from "solid-js";
import { test } from "vitest";

import { runPattern } from "../../shared/pattern-tester";
import Subject from "./TimeoutDialog";

test("meets the dialog contract", async () => {
    const [openState, setOpenState] = createSignal<boolean>(false);
    const { container } = render(() => (
        <Subject
            label="Session about to expire"
            open={openState()}
            onCancel={() => setOpenState(false)}
        >
            <button>Stay signed in</button>
        </Subject>
    ));
    await runPattern("dialog", {
        root: container,
        hook: "timeout-dialog",
        act: async (run: () => Promise<void>) => {
            await run();
            flush();
        },
        open: () => {
            setOpenState(false);
            flush();
            setOpenState(true);
            flush();
        },
    });
});
