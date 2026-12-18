/**
 * `<lily-record-editor-fields>` — a record draft's fields with no <form>, buttons or error summary, for a form the page
 * already has (tasks.md P86-T6). `<lily-record-editor>` draws its own fields the same way, so the two never differ.
 *
 * This file implements the class but does NOT register it; `index.ts` does.
 *
 * Properties (set them before `draft`, which draws the fields):
 *   draft — RecordDraft<K>, REQUIRED. From createRecordDraft. Several elements may share one draft: each shows the same
 *     values and errors.
 *   fields — readonly K[]. Only these fields of the draft, in the draft's order (one step or column of a form). Default:
 *     all. A field that no element draws is still validated: its error would be seen by nobody.
 *   renderCustom, renderAdjacent, renderCounter, sections — as on `<lily-record-editor>`.
 *
 * Attributes: `error-prefix`, `required-text`, `optional-text` and `read-only`, as on `<lily-record-editor>`; `id-prefix`, the start of every control's
 * id, `{id-prefix}-{key}` (default: unique to this element).
 *
 * Methods:
 *   confirm() — validates the draft, shows the errors, focuses the first, and returns the draft's result. Call it from the
 *     form's submit handler. With several on one draft, pass every one's badInput() to draft.confirm instead.
 *   badInput() — the fields here holding text their value does not have (a date half typed), for draft.confirm({ badInput }).
 *   reject(errors, formErrors?) — shows a refused write's errors and focuses the first.
 * An error of the form as a whole (draft.formErrors, or the result's) is the page's to show: it has no field here.
 *   openErrors() — opens each closed section with an error. focusField(key), focusFirst(), fieldId(key).
 *
 * The controls have no `name`, so a native submission does not carry them: the patch comes from the draft.
 *
 * Children present when the element first connects are kept, after the fields.
 *
 * Unused means free: the element subscribes to its draft only while it is connected.
 */
import type { RecordDraft, RecordDraftResult } from "./record-draft.js";
import { RecordEditorView, type RecordEditorDrawing } from "./record-editor-view.js";

let instances = 0;

/** Custom-element class implementing `<lily-record-editor-fields>`. */
export class RecordEditorFields<K extends string = string>
    extends HTMLElement
    implements RecordEditorDrawing<K>
{
    static get observedAttributes(): string[] {
        return ["error-prefix", "required-text", "optional-text", "read-only", "id-prefix"];
    }

    renderCustom?: RecordEditorDrawing<K>["renderCustom"];
    renderAdjacent?: RecordEditorDrawing<K>["renderAdjacent"];
    renderCounter?: RecordEditorDrawing<K>["renderCounter"];
    sections?: RecordEditorDrawing<K>["sections"];
    fields?: readonly K[];

    private _draft: RecordDraft<K> | undefined;
    private readonly uid = `record-editor-fields-${++instances}`;
    private view: RecordEditorView<K> | null = null;
    private unsubscribe: (() => void) | null = null;
    private extra: Node[] | null = null;

    get draft(): RecordDraft<K> | undefined {
        return this._draft;
    }

    set draft(next: RecordDraft<K> | undefined) {
        if (next === this._draft) return;
        this._draft = next;
        if (this.isConnected) this.build();
    }

    get readOnly(): boolean {
        return this.hasAttribute("read-only");
    }

    set readOnly(next: boolean) {
        this.toggleAttribute("read-only", next);
    }

    connectedCallback(): void {
        // Children the page put inside the element stay, after the fields.
        if (this.extra === null) this.extra = [...this.childNodes];
        this.build();
    }

    disconnectedCallback(): void {
        this.unsubscribe?.();
        this.unsubscribe = null;
    }

    attributeChangedCallback(_name: string, was: string | null, now: string | null): void {
        if (this.view && this.isConnected && was !== now) this.build();
    }

    private build(): void {
        this.unsubscribe?.();
        this.unsubscribe = null;
        this.view = null;
        const draft = this._draft;
        const extra = this.extra ?? [];
        if (!draft) return this.replaceChildren(...extra);
        const view = new RecordEditorView<K>({
            draft,
            extra,
            fields: this.fields,
            sections: this.sections,
            renderCustom: this.renderCustom,
            renderAdjacent: this.renderAdjacent,
            renderCounter: this.renderCounter,
            idPrefix: this.getAttribute("id-prefix") || this.uid,
            errorPrefix: this.getAttribute("error-prefix"),
            requiredText: this.getAttribute("required-text"),
            optionalText: this.getAttribute("optional-text"),
            readOnly: this.readOnly,
        });
        this.view = view;
        this.replaceChildren(view.root);
        this.unsubscribe = draft.subscribe(() => view.sync());
    }

    /** Validates the draft, shows the errors and focuses the first; returns the draft's result. */
    confirm(): RecordDraftResult<K> | undefined {
        const result = this._draft?.confirm({ badInput: this.badInput() });
        if (result?.kind === "invalid") this.focusErrors(result.first);
        return result;
    }

    /** Shows a refused write's errors (draft.reject) and focuses the first; returns its key. */
    reject(
        errors: Partial<Record<K, string>>,
        formErrors?: string | readonly string[],
    ): K | undefined {
        const first = this._draft?.reject(errors, formErrors);
        this.focusErrors(first);
        return first;
    }

    private focusErrors(first: K | undefined): void {
        if (first === undefined) return;
        this.openErrors();
        this.focusField(first);
    }

    /** The fields here holding text their value does not have (a date half typed), for draft.confirm({ badInput }). */
    badInput(): K[] {
        return this.view?.badInput() ?? [];
    }

    /** The DOM id of a field's control (the first of several), for a link from an error summary. */
    fieldId(key: K): string | undefined {
        return this.view?.fieldId(key);
    }

    /** Moves focus to a field's control (the first of several), opening its section if it is closed. */
    focusField(key: K): void {
        this.view?.focusField(key);
    }

    /** Moves focus to the first shown field that can be edited, as after "Add and start another". */
    focusFirst(): void {
        this.view?.focusFirst();
    }

    /** Opens each closed section with an error, which would otherwise go unseen. */
    openErrors(): void {
        this.view?.openErrors();
    }
}
