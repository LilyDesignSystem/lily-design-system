export { RecordEditor } from "./record-editor.component";
export { RecordEditorDialog } from "./record-editor-dialog.component";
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
    RECORD_FIELD_KINDS,
} from "./record-draft";
export type {
    RecordDraft,
    RecordDraftResult,
    RecordDraftSnapshot,
    RecordField,
    RecordFieldKind,
    RecordChoice,
    RecordValues,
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
} from "./record-draft";
