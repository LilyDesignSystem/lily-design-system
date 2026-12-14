// @vitest-environment node
// SSR-safe: with no DOM, the components render to HTML on the server.
import { describe, expect, test } from "vitest";
import { renderToString } from "react-dom/server";
import { RecordEditor } from "./RecordEditor";
import { RecordEditorDialog } from "./RecordEditorDialog";
import { createRecordDraft } from "./record-draft";

describe("server rendering", () => {
    test("the form and the dialog render on the server without a DOM", () => {
        const draft = createRecordDraft<"t">([{ key: "t", kind: "text", label: "Title" }], {
            t: "A",
        });
        const form = renderToString(
            <RecordEditor
                draft={draft}
                label="Edit"
                confirmLabel="Done"
                cancelLabel="Cancel"
            />,
        );
        expect(form).toContain('class="record-editor');
        expect(form).toContain('value="A"');
        const dialog = renderToString(
            <RecordEditorDialog
                heading="Edit"
                closeLabel="Close"
            >
                body
            </RecordEditorDialog>,
        );
        expect(dialog).toContain("<dialog");
    });
});
