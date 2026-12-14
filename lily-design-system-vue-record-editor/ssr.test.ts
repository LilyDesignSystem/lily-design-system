// @vitest-environment node
// SSR-safe: with no DOM, the components render to HTML on the server.
import { describe, expect, test } from "vitest";
import { createSSRApp, h } from "vue";
import { renderToString } from "vue/server-renderer";
import RecordEditor from "./RecordEditor.vue";
import RecordEditorDialog from "./RecordEditorDialog.vue";
import { createRecordDraft, type RecordDraft } from "./record-draft";

describe("server rendering", () => {
    test("the form and the dialog render on the server without a DOM", async () => {
        const draft = createRecordDraft<"t">([{ key: "t", kind: "text", label: "Title" }], {
            t: "A",
        });
        const form = await renderToString(
            createSSRApp({
                render: () =>
                    h(RecordEditor, {
                        draft: draft as unknown as RecordDraft<string>,
                        label: "Edit",
                        confirmLabel: "Done",
                        cancelLabel: "Cancel",
                    }),
            }),
        );
        expect(form).toContain('class="record-editor');
        expect(form).toContain('value="A"');
        const dialog = await renderToString(
            createSSRApp({
                render: () =>
                    h(RecordEditorDialog, { heading: "Edit", closeLabel: "Close" }, () => "body"),
            }),
        );
        expect(dialog).toContain("<dialog");
    });
});
