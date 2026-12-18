/**
 * Barrel re-export for `<lily-record-editor>`, `<lily-record-editor-fields>` and `<lily-record-editor-dialog>`.
 *
 * Importing this module registers the three custom elements. Registration is idempotent. To use other tag names, import
 * the classes from `./record-editor`, `./record-editor-fields` and `./record-editor-dialog` and call `customElements.define`.
 */
import { RecordEditor } from "./record-editor.js";
import { RecordEditorFields } from "./record-editor-fields.js";
import { RecordEditorDialog } from "./record-editor-dialog.js";
export { RecordEditor, RecordEditorFields, RecordEditorDialog };
export {
    createRecordDraft,
    required,
    maxCodePoints,
    maxLength,
    maxItemCodePoints,
    notAfterToday,
    realDate,
    localToday,
    itemsOf,
    valueOf,
    toValues,
    toRecord,
    RECORD_FIELD_KINDS,
    resolveAttributes,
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
    RecordEditorDone,
    RecordEditorInvalid,
    RecordEditorErrorSummary,
    RecordEditorErrorSummaryItem,
    RecordEditorCounter,
    RecordEditorSection,
    RecordDraftOptions,
    RecordAttributeValue,
} from "./record-draft.js";

if (typeof customElements !== "undefined") {
    if (!customElements.get("lily-record-editor"))
        customElements.define("lily-record-editor", RecordEditor);
    if (!customElements.get("lily-record-editor-fields"))
        customElements.define("lily-record-editor-fields", RecordEditorFields);
    if (!customElements.get("lily-record-editor-dialog"))
        customElements.define("lily-record-editor-dialog", RecordEditorDialog);
}
export { measureText, textLength } from "./text-length.js";
export type { TextLength, TextLengthOptions, TextLengthUnit } from "./text-length.js";
