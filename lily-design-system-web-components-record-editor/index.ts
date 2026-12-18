/**
 * Barrel re-export for `<lily-record-editor>` and `<lily-record-editor-dialog>`.
 *
 * Importing this module registers both custom elements. Registration is idempotent. To use other tag names, import
 * the classes from `./record-editor` and `./record-editor-dialog` and call `customElements.define`.
 */
import { RecordEditor } from "./record-editor.js";
import { RecordEditorDialog } from "./record-editor-dialog.js";
export { RecordEditor, RecordEditorDialog };
export {
    createRecordDraft,
    required,
    maxCodePoints,
    maxItemCodePoints,
    notAfterToday,
    realDate,
    localToday,
    itemsOf,
    valueOf,
    toValues,
    toRecord,
    RECORD_FIELD_KINDS,
} from "./record-draft.js";
export type {
    RecordDraft,
    RecordDraftResult,
    RecordDraftSnapshot,
    RecordField,
    RecordFieldKind,
    RecordChoice,
    RecordValues,
    RecordTypedValue,
    Validator,
    ValidationContext,
    RecordValidator,
    RecordValidationContext,
    CreateRecordDraftOptions,
    ConfirmOptions,
    RecordEditorCustomField,
    RecordEditorActions,
    RecordEditorConfirmHandler,
    RecordEditorOutcome,
} from "./record-draft.js";

if (typeof customElements !== "undefined") {
    if (!customElements.get("lily-record-editor"))
        customElements.define("lily-record-editor", RecordEditor);
    if (!customElements.get("lily-record-editor-dialog"))
        customElements.define("lily-record-editor-dialog", RecordEditorDialog);
}
