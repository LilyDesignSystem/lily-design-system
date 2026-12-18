/**
 * `<lily-record-editor>` — the form body of a record editor: the fields of one record, a local draft, and a
 * confirmation that returns only what changed. It never reads or writes a data source.
 *
 * This file implements the class but does NOT register it; `index.ts` does.
 *
 * Properties:
 *   draft — RecordDraft<K>, REQUIRED. From createRecordDraft(fields, values), made by the caller when the editor
 *     opens. Setting a new draft builds the form again; a refresh of the caller's data must not make a new one.
 *   renderCustom — (field: RecordEditorCustomField<K>) => Node | { node: Node; update(field): void }. Draws
 *     `custom` and `list` fields; called once per draft, and again after a cancel or a reset. Return `update` to
 *     hear later changes (an external draft.change(), a new error). REQUIRED when a field is custom or list.
 *   confirmWith — (result) => outcome | Promise<outcome>. Called after the confirm event; gives what became of the
 *     confirmation, { saved?, errors?, formErrors? }. Until a promise settles the editor is busy, and `pending` says so
 *     (a getter, and the `recordpending` event). Nothing returned, nothing assumed.
 *   renderActions — (actions: RecordEditorActions) => Node | { node: Node; update(actions): void }. Replaces the
 *     two default buttons; confirm(intent) names a secondary action.
 *   renderAdjacent — (field: RecordEditorCustomField<K>) => Node | { node, update } | null. Drawn after each field's
 *     control (a Today button).
 *   renderCounter — (counter: RecordEditorCounter<K>) => Node | { node, update }. Draws the count of a field with
 *     `characterCount`, which requires it; called again as the count changes, unless it returns `update`.
 *   renderErrorSummary — (summary: RecordEditorErrorSummary<K>) => Node | { node, update }. Your error summary, focused
 *     instead of the first field; called again as the errors change, unless it returns `update`.
 *   sections — RecordEditorSection<K>[]. Groups the fields under legends; every field once, in the draft's order.
 *   Set the render functions and `sections` before `draft`, which draws the form.
 *
 * Attributes: `label` (REQUIRED, the form's accessible name), `confirm-label` and `cancel-label` (REQUIRED without
 * renderActions or `read-only`), `error-prefix` (put before each error, in its own span), `required-text` and `optional-text`
 * (put after the label of each field with `required: true`, or of every other field when given), `read-only` (boolean: every
 * value as text, with no actions), `busy` (boolean: confirm and cancel do nothing, buttons are aria-disabled, aria-busy is set).
 *
 * Events (bubbling CustomEvents): `recordconfirm` (detail { kind: "done", patch, base, intent? }), `recordinvalid`
 * (detail { kind: "invalid", first, errors, fieldIds, intent? }; focus is already on the first invalid control, or on your
 * error summary), `recordcancel`.
 *
 * Methods: confirm(intent?), cancel(), fieldId(key), focusField(key), focusFirst(), reject(errors, formErrors?).
 *
 * Children present when the element first connects are kept, after the fields.
 *
 * Keyboard: Enter in a text field confirms (native form submission). The form handles no Escape.
 *
 * Accessibility: each control has a <label for>, its hint and error linked with aria-describedby, and aria-invalid
 * when in error. Errors are not live regions: an invalid confirmation moves focus to the first invalid control.
 *
 * Unused means free: the element subscribes to its draft only while it is connected.
 */
import {
    isPromise,
    settleOutcome,
    type RecordDraft,
    type RecordEditorActions,
    type RecordEditorConfirmHandler,
    type RecordEditorDone,
    type RecordEditorErrorSummary,
    type RecordEditorInvalid,
    type RecordEditorOutcome,
} from "./record-draft.js";
import {
    drawnNode,
    putError,
    RecordEditorView,
    setOrRemove,
    type Drawn,
    type RecordEditorDrawing,
} from "./record-editor-view.js";

let instances = 0;
/** The attributes that draw the form again. */
const REDRAWN = ["error-prefix", "required-text", "optional-text", "read-only"];

/** Custom-element class implementing `<lily-record-editor>`. */
export class RecordEditor<K extends string = string>
    extends HTMLElement
    implements RecordEditorDrawing<K>
{
    static get observedAttributes(): string[] {
        return ["label", "confirm-label", "cancel-label", "busy", ...REDRAWN];
    }

    renderCustom?: RecordEditorDrawing<K>["renderCustom"];
    renderAdjacent?: RecordEditorDrawing<K>["renderAdjacent"];
    renderCounter?: RecordEditorDrawing<K>["renderCounter"];
    sections?: RecordEditorDrawing<K>["sections"];
    renderErrorSummary?: (
        summary: RecordEditorErrorSummary<K>,
    ) => Drawn<RecordEditorErrorSummary<K>>;
    /** Called after recordconfirm; may return, or promise, what became of the confirmation. */
    confirmWith?: RecordEditorConfirmHandler<K>;
    renderActions?: (actions: RecordEditorActions) => Drawn<RecordEditorActions>;

    private _draft: RecordDraft<K> | undefined;
    private readonly uid = `record-editor-${++instances}`;
    private form: HTMLFormElement | null = null;
    private view: RecordEditorView<K> | null = null;
    /** The error summary, above the fields while there is an error for it. */
    private summary: HTMLElement | null = null;
    private summaryShown = "";
    private summaryUpdate: ((summary: RecordEditorErrorSummary<K>) => void) | null = null;
    private confirmButton: HTMLButtonElement | null = null;
    private cancelButton: HTMLButtonElement | null = null;
    private actionsUpdate: ((actions: RecordEditorActions) => void) | null = null;
    private unsubscribe: (() => void) | null = null;
    private extra: Node[] | null = null;

    get draft(): RecordDraft<K> | undefined {
        return this._draft;
    }

    set draft(next: RecordDraft<K> | undefined) {
        if (next === this._draft) return;
        const was = this.pending;
        this._draft = next;
        if (this.isConnected) this.build();
        this.tellPending(was);
    }

    // The draft whose confirmation has not settled. Only that one is busy: a new draft in its place is not held up.
    private waiting: RecordDraft<K> | undefined;

    /** True while a promise confirmWith returned has not settled. */
    get pending(): boolean {
        return this.waiting !== undefined && this.waiting === this._draft;
    }

    private get working(): boolean {
        return this.busy || this.pending;
    }

    private tellPending(was: boolean): void {
        const { pending } = this;
        if (pending === was) return;
        this.syncBusy();
        this.dispatchEvent(
            new CustomEvent("recordpending", { bubbles: true, detail: { pending } }),
        );
    }

    private setWaiting(next: RecordDraft<K> | undefined): void {
        const was = this.pending;
        this.waiting = next;
        this.tellPending(was);
    }

    // The outcome goes to the draft that was confirmed, even if another has replaced it since.
    private settle(confirmed: RecordDraft<K>, outcome: RecordEditorOutcome<K> | void): void {
        const refused = settleOutcome(confirmed, outcome);
        if (refused && confirmed === this._draft) this.focusErrors(refused.first);
    }

    private async wait(
        confirmed: RecordDraft<K>,
        promise: Promise<RecordEditorOutcome<K> | void>,
    ): Promise<void> {
        this.setWaiting(confirmed);
        try {
            this.settle(confirmed, await promise);
        } finally {
            if (this.waiting === confirmed) this.setWaiting(undefined);
        }
    }

    get busy(): boolean {
        return this.hasAttribute("busy");
    }

    set busy(next: boolean) {
        this.toggleAttribute("busy", next);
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

    attributeChangedCallback(name: string, was: string | null, now: string | null): void {
        if (!this.form) return;
        if (REDRAWN.includes(name) && was !== now && this.isConnected) this.build();
        if (name === "label") setOrRemove(this.form, "aria-label", this.getAttribute("label"));
        if (name === "confirm-label" && this.confirmButton)
            this.confirmButton.textContent = this.getAttribute("confirm-label");
        if (name === "cancel-label" && this.cancelButton)
            this.cancelButton.textContent = this.getAttribute("cancel-label");
        if (name === "busy") this.syncBusy();
    }

    /** Validates; emits recordconfirm or recordinvalid (after moving focus to the errors). An intent names the action. */
    confirm(given?: unknown): void {
        const draft = this._draft;
        if (!draft || this.readOnly || this.working) return;
        // Passed straight to a listener, confirm receives the event: that is no intent.
        const intent = typeof given === "string" ? { intent: given } : {};
        const result = draft.confirm({ badInput: this.view?.badInput() });
        // The draft has already told the form, so the error is linked before focus reads it.
        if (result.kind === "invalid") {
            this.focusErrors(result.first);
            const fieldIds = Object.fromEntries(
                Object.keys(result.errors).map((key) => [key, this.fieldId(key as K)]),
            ) as Partial<Record<K, string>>;
            this.emit("recordinvalid", { ...result, fieldIds, ...intent });
        } else {
            const done = { ...result, ...intent };
            this.emit("recordconfirm", done);
            const outcome = this.confirmWith?.(done);
            // Not awaited: a rejection stays unhandled here, so it reaches the page's own error reporting.
            if (isPromise(outcome)) void this.wait(draft, outcome);
            else this.settle(draft, outcome);
        }
    }

    /** Discards the draft and emits recordcancel. */
    cancel(): void {
        if (!this._draft || this.working) return;
        this._draft.cancel();
        this.emit("recordcancel", undefined);
    }

    /** The DOM id of a field's control (the first of several), for a link from an error summary. */
    fieldId(key: K): string {
        return this.view?.fieldId(key) ?? `${this.uid}-${key}`;
    }

    /** Moves focus to a field's control (the first of several), opening its section if it is closed. */
    focusField(key: K): void {
        this.view?.focusField(key);
    }

    /** Moves focus to the first shown field that can be edited, as after "Add and start another". */
    focusFirst(): void {
        this.view?.focusFirst();
    }

    // After errors appear: the summary when there is one (the page's, or an error of the form as a whole), else the
    // first invalid field.
    private focusErrors(first: K | undefined): void {
        this.view?.openErrors();
        if (this.summary) this.summary.focus();
        else if (first !== undefined) this.focusField(first);
    }

    /** Shows a refused write's errors (draft.reject), the form's own above the fields, and focuses them. */
    reject(
        errors: Partial<Record<K, string>>,
        formErrors?: string | readonly string[],
    ): K | undefined {
        const first = this._draft?.reject(errors, formErrors);
        this.focusErrors(first);
        return first;
    }

    private emit(
        type: string,
        detail: RecordEditorDone<K> | RecordEditorInvalid<K> | undefined,
    ): void {
        this.dispatchEvent(new CustomEvent(type, { bubbles: true, detail }));
    }

    private build(): void {
        this.unsubscribe?.();
        this.unsubscribe = null;
        const draft = this._draft;
        if (!draft) {
            this.replaceChildren(...(this.extra ?? []));
            this.form = null;
            this.view = null;
            return;
        }
        if (
            !this.readOnly &&
            !this.renderActions &&
            (!this.hasAttribute("confirm-label") || !this.hasAttribute("cancel-label"))
        )
            throw new Error(
                "RecordEditor: confirm-label and cancel-label are required without renderActions",
            );

        const view = new RecordEditorView<K>({
            draft,
            extra: this.extra ?? [],
            sections: this.sections,
            renderCustom: this.renderCustom,
            renderAdjacent: this.renderAdjacent,
            renderCounter: this.renderCounter,
            idPrefix: this.uid,
            errorPrefix: this.getAttribute("error-prefix"),
            requiredText: this.getAttribute("required-text"),
            optionalText: this.getAttribute("optional-text"),
            readOnly: this.readOnly,
        });
        const form = document.createElement("form");
        form.className = "record-editor";
        form.noValidate = true;
        if (this.readOnly) form.dataset.readOnly = "";
        setOrRemove(form, "aria-label", this.getAttribute("label"));
        form.addEventListener("submit", (event) => {
            event.preventDefault();
            this.confirm();
        });
        this.form = form;
        this.view = view;
        this.summary = null;
        form.append(view.root);
        this.confirmButton = null;
        this.cancelButton = null;
        this.actionsUpdate = null;
        // A read-only editor has no actions: the surrounding dialog's close button closes it.
        if (!this.readOnly) form.append(this.buildActions());
        this.replaceChildren(form);
        this.syncSummary();
        this.syncBusy();
        this.unsubscribe = draft.subscribe(() => {
            view.sync();
            this.syncSummary();
        });
    }

    /** Shows the errors above the fields: the page's summary while there is any error, else the form's own errors. */
    private syncSummary(): void {
        const draft = this._draft;
        if (!draft || !this.form) return;
        const { formErrors } = draft;
        const errors = draft.fields.flatMap(({ key, label }) => {
            const message = draft.errors[key];
            return message ? [{ key, label, message, id: this.fieldId(key) }] : [];
        });
        const wanted = formErrors.length > 0 || (this.renderErrorSummary && errors.length > 0);
        if (this.readOnly || !wanted) {
            this.summary?.remove();
            this.summary = null;
            return;
        }
        const given = { errors, formErrors };
        const shown = JSON.stringify(given);
        if (this.summary && this.summaryShown === shown) return;
        this.summaryShown = shown;
        if (!this.summary) {
            this.summary = document.createElement("div");
            this.summary.className = "record-editor-error-summary";
            this.summary.tabIndex = -1;
            this.summaryUpdate = null;
            this.form.prepend(this.summary);
        }
        if (this.summaryUpdate) return this.summaryUpdate(given);
        if (this.renderErrorSummary) {
            const drawn = drawnNode(this.renderErrorSummary(given));
            this.summaryUpdate = drawn.update;
            this.summary.replaceChildren(drawn.node);
            return;
        }
        this.summary.replaceChildren(
            ...formErrors.map((message) => {
                const text = document.createElement("p");
                text.className = "field-error record-editor-error";
                putError(text, message, this.getAttribute("error-prefix"));
                return text;
            }),
        );
    }

    private actionContext(): RecordEditorActions {
        return {
            busy: this.working,
            confirm: (intent) => this.confirm(intent),
            cancel: () => this.cancel(),
        };
    }

    private buildActions(): Node {
        if (this.renderActions) {
            const drawn = drawnNode(this.renderActions(this.actionContext()));
            this.actionsUpdate = drawn.update;
            return drawn.node;
        }
        const actions = document.createElement("div");
        actions.className = "record-editor-actions";
        const confirm = document.createElement("button");
        confirm.className = "record-editor-confirm";
        confirm.type = "submit";
        confirm.textContent = this.getAttribute("confirm-label");
        const cancel = document.createElement("button");
        cancel.className = "record-editor-cancel";
        cancel.type = "button";
        cancel.textContent = this.getAttribute("cancel-label");
        cancel.addEventListener("click", () => this.cancel());
        this.confirmButton = confirm;
        this.cancelButton = cancel;
        actions.append(confirm, cancel);
        return actions;
    }

    private syncBusy(): void {
        if (!this.form) return;
        const busy = this.working;
        setOrRemove(this.form, "aria-busy", busy ? "true" : null);
        // aria-disabled, not disabled: focus stays on the button that was pressed.
        for (const button of [this.confirmButton, this.cancelButton])
            if (button) setOrRemove(button, "aria-disabled", busy ? "true" : null);
        this.actionsUpdate?.(this.actionContext());
    }
}
