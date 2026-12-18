// What RecordEditorFields shares with the two components that draw for it, RecordEditorRows and RecordEditorControl: the
// draft as it stands, and the ids and descriptions made from it. Each member is read while drawing, so it is followed.
import type {
    RecordDraft,
    RecordDraftSnapshot,
    RecordEditorCounter,
    RecordEditorCustomField,
    RecordField,
} from "./record-draft";

export interface RecordEditorView<K extends string> {
    readonly draft: RecordDraft<K>;
    readonly snap: RecordDraftSnapshot<K>;
    readonly errorPrefix: string | undefined;
    readonly readOnly: boolean;
    idOf(key: string): string;
    describedBy(field: RecordField<K>): string | undefined;
    /** The words after a field's label that say whether it must be answered. */
    mark(field: RecordField<K>): { className: string; text: string } | undefined;
    inError(field: RecordField<K>): boolean;
    customField(field: RecordField<K>): RecordEditorCustomField<K>;
    counter(field: RecordField<K>): RecordEditorCounter<K>;
    /** The parts of a group that visibleWhen shows now. */
    parts(group: RecordField<K>): RecordField<K>[];
}

/** The slots a consumer draws with, handed down to where each is drawn. */
export interface RecordEditorFieldSlots<K extends string> {
    custom?(props: RecordEditorCustomField<K>): unknown;
    adjacent?(props: RecordEditorCustomField<K>): unknown;
    counter?(props: RecordEditorCounter<K>): unknown;
}
