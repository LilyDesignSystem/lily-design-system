// SSR-safe: the components render to HTML on the server, with Solid's server build.
// @vitest-environment node
import { describe, expect, test } from "vitest";
import { renderToString } from "@solidjs/web";
import { RecordEditor } from "./RecordEditor";
import { RecordEditorDialog } from "./RecordEditorDialog";
import { createRecordDraft } from "./record-draft";

describe("server rendering", () => {
    test("the form and the dialog render on the server without a DOM", () => {
        const draft = createRecordDraft<"t">([{ key: "t", kind: "text", label: "Title" }], {
            t: "A",
        });
        const form = renderToString(() => (
            <RecordEditor
                draft={draft}
                label="Edit"
                confirmLabel="Done"
                cancelLabel="Cancel"
            />
        ));
        expect(form).toContain("record-editor");
        expect(form).toContain('value="A"');
        const dialog = renderToString(() => (
            <RecordEditorDialog
                heading="Edit"
                closeLabel="Close"
            >
                body
            </RecordEditorDialog>
        ));
        expect(dialog).toContain("<dialog");
    });
});
