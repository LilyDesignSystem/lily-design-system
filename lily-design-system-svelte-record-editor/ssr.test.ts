// @vitest-environment node
// SSR-safe: with no DOM, the components compile for the server and render to HTML.
import { describe, expect, test } from "vitest";
import { render as renderOnServer } from "svelte/server";
import RecordEditor from "./RecordEditor.svelte";
import RecordEditorDialog from "./RecordEditorDialog.svelte";
import RecordEditorFields from "./RecordEditorFields.svelte";
import { createRecordDraft, type RecordDraft } from "./record-draft.js";

describe("server rendering", () => {
    test("the form and the dialog render on the server without a DOM", () => {
        const draft = createRecordDraft<"t">([{ key: "t", kind: "text", label: "Title" }], {
            t: "A",
        });
        const form = renderOnServer(RecordEditor, {
            props: {
                draft: draft as unknown as RecordDraft<string>,
                label: "Edit",
                confirmLabel: "Done",
                cancelLabel: "Cancel",
            },
        });
        expect(form.body).toContain('class="record-editor');
        expect(form.body).toContain('value="A"');
        const fields = renderOnServer(RecordEditorFields, {
            props: { draft: draft as unknown as RecordDraft<string> },
        });
        expect(fields.body).toContain('value="A"');
        expect(fields.body).not.toContain("<form");
        const closed = renderOnServer(RecordEditorDialog, {
            props: { heading: "Edit", closeLabel: "Close", children: (() => {}) as never },
        });
        expect(closed.body).not.toContain("<dialog");
        const dialog = renderOnServer(RecordEditorDialog, {
            props: {
                heading: "Edit",
                closeLabel: "Close",
                open: true,
                children: (() => {}) as never,
            },
        });
        expect(dialog.body).toContain("<dialog");
    });
});
