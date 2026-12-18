export { default, default as RecordEditor } from "./RecordEditor.vue";
export { default as RecordEditorFields } from "./RecordEditorFields.vue";
export { default as RecordEditorDialog } from "./RecordEditorDialog.vue";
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
} from "./record-draft";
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
} from "./record-draft";
export { measureText, textLength } from "./text-length";
export type { TextLength, TextLengthOptions, TextLengthUnit } from "./text-length";
