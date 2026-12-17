"use client";

// A bar of unsaved changes (tasks.md P96-T18, ported from the SvelteKit reference in P96-T42; Roadmaps' pending bar is
// the case). The UnsavedChanges composition is a labelled region, not ActionBar's toolbar: Publish and Discard are
// each a Tab stop, and only the status line is live, so saving, failure and retry are each said once, the bar is not
// announced again, and focus stays on the button that was pressed. A busy button is aria-disabled (the React Button
// has no disabledFocusable; the click is refused here), never the native disabled. The page decides what is safe;
// here a checkbox makes the next publish fail. e2e/unsaved-changes.spec.ts checks it.

import { useRef, useState } from "react";
import BackLink from "@lily/BackLink";
import Button from "@lily/Button";
import CheckboxInput from "@lily/CheckboxInput";
import UnsavedChanges from "@/lib/compositions/UnsavedChanges";

// English plural forms from Intl.PluralRules; another language brings its own forms and words.
const plural = new Intl.PluralRules("en");
const changes = (n: number) => `${n} ${plural.select(n) === "one" ? "change" : "changes"}`;

type Phase = "idle" | "saving" | "failed" | "saved";

export default function UnsavedChangesPage() {
    const [count, setCount] = useState(3);
    const [phase, setPhase] = useState<Phase>("idle");
    const [failNext, setFailNext] = useState(true);
    const [attempts, setAttempts] = useState(0);
    // Read at once by a second key press, before React has rendered the first one's state.
    const saving = useRef(false);

    const message =
        phase === "saving"
            ? `Publishing ${changes(count)}…`
            : phase === "failed"
              ? `Could not publish. Your ${changes(count)} are kept. Try again.`
              : phase === "saved"
                ? "All changes published."
                : count === 0
                  ? "No unsaved changes."
                  : `${changes(count)} not yet published.`;
    const unavailable = phase === "saving" || count === 0;

    async function publish() {
        // A second activation while publishing, or with nothing to publish, is refused.
        if (saving.current || count === 0) return;
        saving.current = true;
        setAttempts((n) => n + 1);
        setPhase("saving");
        await new Promise((resolve) => setTimeout(resolve, 600));
        saving.current = false;
        if (failNext) {
            setFailNext(false);
            setPhase("failed");
            return;
        }
        setCount(0);
        setPhase("saved");
    }

    function discard() {
        if (saving.current || count === 0) return;
        setCount(0);
        setPhase("idle");
    }

    return (
        <main className="page-wrapper">
            <BackLink href="/">Back to examples</BackLink>
            <h1>A bar of unsaved changes</h1>
            <p>
                You have edited three roadmap items. Publish them, or discard them. The first
                publish fails, as a lost connection would; publish again to retry. Focus stays on
                the button you pressed.
            </p>
            <label>
                <CheckboxInput
                    checked={failNext}
                    onChange={setFailNext}
                />{" "}
                Make the next publish fail
            </label>

            <div
                className="unsaved-changes-demo"
                data-attempts={attempts}
            >
                <UnsavedChanges
                    label="Unsaved changes"
                    message={message}
                    state={phase}
                >
                    <Button
                        aria-disabled={unavailable || undefined}
                        aria-busy={phase === "saving" ? "true" : undefined}
                        onClick={publish}
                    >
                        Publish changes
                    </Button>
                    <Button
                        aria-disabled={unavailable || undefined}
                        onClick={discard}
                    >
                        Discard changes
                    </Button>
                </UnsavedChanges>
            </div>
        </main>
    );
}
