import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import { createRecordDraft, RecordEditor, RecordEditorDialog } from "../index";
import {
    harnessFields,
    VALUES,
} from "../../lily-design-system-svelte-record-editor/e2e/harness-fields";

let today = "2026-12-14";
const fields = harnessFields(() => today);

function Harness() {
    const [open, setOpen] = useState(false);
    const [busy, setBusy] = useState(false);
    const [placement, setPlacement] = useState<"center" | "side">("center");
    const [draft, setDraft] = useState(() => createRecordDraft(fields, VALUES));
    const [log, setLog] = useState<string[]>([]);
    const [removeOpener, setRemoveOpener] = useState(false);
    const say = (line: string) => setLog((lines) => [...lines, line]);
    function requestClose(reason: "escape" | "close") {
        say(`request:${reason}`);
        setOpen(false);
    }
    return (
        <main>
            <h1
                id="fallback"
                tabIndex={-1}
            >
                Roadmap
            </h1>
            {removeOpener ? null : (
                <button
                    id="opener"
                    type="button"
                    onClick={() => {
                        setDraft(createRecordDraft(fields, VALUES));
                        setOpen(true);
                    }}
                >
                    Edit
                </button>
            )}
            <button
                id="outside"
                type="button"
                onClick={() => say("outside")}
            >
                Outside
            </button>
            <output id="log">{log.join(",")}</output>
            <RecordEditorDialog
                open={open}
                heading="Edit roadmap"
                closeLabel="Close"
                placement={placement}
                busy={busy}
                onRequestClose={requestClose}
                returnFocus={() => document.getElementById("fallback")}
            >
                <RecordEditor
                    draft={draft}
                    label="Roadmap details"
                    confirmLabel="Done"
                    cancelLabel="Cancel"
                    busy={busy}
                    errorPrefix="Gwall:"
                    onConfirm={(result) => {
                        say(`done:${JSON.stringify(result.patch)}`);
                        setOpen(false);
                    }}
                    onCancel={() => requestClose("close")}
                    renderAdjacent={({ field, change }) =>
                        field.key === "when" ? (
                            <button
                                id="today"
                                type="button"
                                onClick={() => change(today)}
                            >
                                Today
                            </button>
                        ) : null
                    }
                >
                    <input
                        id="nested"
                        aria-label="Nested widget"
                        onKeyDown={(event) => {
                            if (event.key !== "Escape") return;
                            event.preventDefault();
                            say("nested-escape");
                        }}
                    />
                </RecordEditor>
                <p>
                    <button
                        id="busy"
                        type="button"
                        onClick={() => setBusy(!busy)}
                    >
                        Toggle busy
                    </button>
                    <button
                        id="restart"
                        type="button"
                        onClick={() => draft.cancel()}
                    >
                        Start again
                    </button>
                    <button
                        id="side"
                        type="button"
                        onClick={() => setPlacement(placement === "side" ? "center" : "side")}
                    >
                        Switch width
                    </button>
                    <button
                        id="midnight"
                        type="button"
                        onClick={() => (today = "2026-12-15")}
                    >
                        Midnight
                    </button>
                    <button
                        id="drop-opener"
                        type="button"
                        onClick={() => setRemoveOpener(true)}
                    >
                        Remove opener
                    </button>
                </p>
            </RecordEditorDialog>
        </main>
    );
}

createRoot(document.getElementById("app")!).render(<Harness />);
