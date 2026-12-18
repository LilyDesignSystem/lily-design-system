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
 *     two default buttons.
 *
 * Attributes: `label` (REQUIRED, the form's accessible name), `confirm-label` and `cancel-label` (REQUIRED without
 * renderActions), `busy` (boolean: confirm and cancel do nothing, buttons are aria-disabled, aria-busy is set).
 *
 * Events (bubbling CustomEvents): `recordconfirm` (detail { kind: "done", patch, base }), `recordinvalid`
 * (detail { kind: "invalid", first, errors }; focus is already on the first invalid control), `recordcancel`.
 *
 * Methods: confirm(), cancel(), focusField(key), focusFirst(), reject(errors, formErrors?).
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
    controlOf,
    unreadInput,
    clearUnread,
    isPromise,
    settleOutcome,
    itemsOf,
    chosenOptions,
    valueOf,
    valueText,
    isInputKind,
    type RecordDraft,
    type RecordDraftResult,
    type RecordEditorActions,
    type RecordEditorConfirmHandler,
    type RecordEditorOutcome,
    type RecordEditorCustomField,
    type RecordField,
} from "./record-draft.js";

type Drawn<T> = Node | { node: Node; update(value: T): void };

interface FieldParts<K extends string> {
    field: RecordField<K>;
    wrapper: HTMLElement;
    /** Marks the field's place in the form while `visibleWhen` keeps its wrapper out of it. */
    place: Text;
    /** The element the error goes before. */
    errorAnchor: Node;
    /** The element that carries aria-describedby. */
    described: HTMLElement | null;
    control: HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement | null;
    boxes: HTMLInputElement[];
    fixed: HTMLElement | null;
    update: ((field: RecordEditorCustomField<K>) => void) | null;
    /** Draws a `custom` or `list` field again, from its value. */
    redraw?: () => void;
    error: HTMLElement | null;
}

let counter = 0;

function drawnNode<T>(drawn: Drawn<T>): { node: Node; update: ((value: T) => void) | null } {
    return drawn instanceof Node
        ? { node: drawn, update: null }
        : { node: drawn.node, update: drawn.update };
}

/** Custom-element class implementing `<lily-record-editor>`. */
export class RecordEditor<K extends string = string> extends HTMLElement {
    static get observedAttributes(): string[] {
        return ["label", "confirm-label", "cancel-label", "busy"];
    }

    renderCustom?: (field: RecordEditorCustomField<K>) => Drawn<RecordEditorCustomField<K>>;
    /** Called after recordconfirm; may return, or promise, what became of the confirmation. */
    confirmWith?: RecordEditorConfirmHandler<K>;
    renderActions?: (actions: RecordEditorActions) => Drawn<RecordEditorActions>;

    private _draft: RecordDraft<K> | undefined;
    private readonly uid = `record-editor-${++counter}`;
    private form: HTMLFormElement | null = null;
    /** The errors of the form as a whole, above the fields while there are any. */
    private formErrors: HTMLElement | null = null;
    private parts = new Map<string, FieldParts<K>>();
    private confirmButton: HTMLButtonElement | null = null;
    private cancelButton: HTMLButtonElement | null = null;
    private start = 0;
    private fields: readonly RecordField<K>[] = [];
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

    connectedCallback(): void {
        // Children the page put inside the element stay, after the fields.
        if (this.extra === null) this.extra = [...this.childNodes];
        this.build();
    }

    disconnectedCallback(): void {
        this.unsubscribe?.();
        this.unsubscribe = null;
    }

    attributeChangedCallback(name: string): void {
        if (!this.form) return;
        if (name === "label") this.setOrRemove(this.form, "aria-label", this.getAttribute("label"));
        if (name === "confirm-label" && this.confirmButton)
            this.confirmButton.textContent = this.getAttribute("confirm-label");
        if (name === "cancel-label" && this.cancelButton)
            this.cancelButton.textContent = this.getAttribute("cancel-label");
        if (name === "busy") this.syncBusy();
    }

    /** Validates; emits recordconfirm or recordinvalid (after moving focus to the first invalid field). */
    confirm(): void {
        const draft = this._draft;
        if (!draft || this.working) return;
        const badInput = unreadInput(this, draft, (key) => this.idOf(key));
        const result = draft.confirm({ badInput });
        // The draft has already told the form, so the error is linked before focus reads it.
        if (result.kind === "invalid") {
            this.focusErrors(result.first);
            this.emit("recordinvalid", result);
        } else {
            this.emit("recordconfirm", result);
            const outcome = this.confirmWith?.(result);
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

    /** Moves focus to a field's control (the first of several). */
    focusField(key: K): void {
        controlOf(this, key, this.idOf(key))?.focus();
    }

    /** Moves focus to the first field that is not fixed, as after "Add and start another". */
    focusFirst(): void {
        const first = this._draft?.fields.find(
            (field) =>
                field.kind !== "fixed" &&
                !field.readOnly &&
                !this._draft!.hidden.includes(field.key),
        );
        if (first) this.focusField(first.key);
    }

    // After errors appear: an error of the form as a whole, else the first invalid field.
    private focusErrors(first: K | undefined): void {
        if (this.formErrors) this.formErrors.focus();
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

    private emit(type: string, detail: RecordDraftResult<K> | undefined): void {
        this.dispatchEvent(new CustomEvent(type, { bubbles: true, detail }));
    }

    private idOf(key: string): string {
        return `${this.uid}-${key}`;
    }

    private setOrRemove(element: Element, name: string, value: string | null | undefined): void {
        if (value === null || value === undefined || value === "") element.removeAttribute(name);
        else element.setAttribute(name, value);
    }

    private build(): void {
        this.unsubscribe?.();
        this.unsubscribe = null;
        const draft = this._draft;
        if (!draft) {
            this.replaceChildren(...(this.extra ?? []));
            this.form = null;
            return;
        }
        // A field drawn by the consumer needs the function that draws it; rendering nothing would hide the field.
        const undrawn = draft.fields.find(
            (field) => (field.kind === "custom" || field.kind === "list") && !this.renderCustom,
        );
        const group = draft.fields.find((field) => field.kind === "group");
        if (group)
            throw new Error(
                `RecordEditor: field "${group.key}" is a group, which only the Svelte, React, Solid and Vue editors draw so far`,
            );
        if (undrawn)
            throw new Error(
                `RecordEditor: field "${undrawn.key}" is ${undrawn.kind} and no renderCustom draws it`,
            );
        if (
            !this.renderActions &&
            (!this.hasAttribute("confirm-label") || !this.hasAttribute("cancel-label"))
        )
            throw new Error(
                "RecordEditor: confirm-label and cancel-label are required without renderActions",
            );

        this.formErrors = null;
        const form = document.createElement("form");
        form.className = "record-editor";
        form.noValidate = true;
        this.setOrRemove(form, "aria-label", this.getAttribute("label"));
        form.addEventListener("submit", (event) => {
            event.preventDefault();
            this.confirm();
        });
        this.parts = new Map();
        this.form = form;
        const fields = document.createElement("div");
        fields.className = "record-editor-fields";
        for (const field of draft.fields) {
            const wrapper = this.buildField(field);
            fields.append(this.parts.get(field.key)!.place, wrapper);
        }
        fields.append(...(this.extra ?? []));
        form.append(fields, this.buildActions());
        this.replaceChildren(form);
        this.start = draft.snapshot().start;
        this.fields = draft.fields;
        this.sync();
        this.syncBusy();
        this.unsubscribe = draft.subscribe(() => this.sync());
    }

    private hintOf(field: RecordField<K>): HTMLElement | null {
        if (!field.hint) return null;
        const hint = document.createElement("p");
        hint.className = "field-description record-editor-hint";
        hint.id = `${this.idOf(field.key)}-hint`;
        hint.textContent = field.hint;
        return hint;
    }

    private buildField(field: RecordField<K>): HTMLElement {
        const id = this.idOf(field.key);
        const hint = this.hintOf(field);
        const parts: FieldParts<K> = {
            field,
            wrapper: document.createElement(
                field.kind === "set" && !field.readOnly ? "fieldset" : "div",
            ),
            place: document.createTextNode(""),
            errorAnchor: document.createTextNode(""),
            described: null,
            control: null,
            boxes: [],
            fixed: null,
            update: null,
            error: null,
        };
        const wrapper = parts.wrapper;
        wrapper.className = "field record-editor-field";
        wrapper.dataset.key = field.key;
        wrapper.dataset.kind = field.kind;
        this.parts.set(field.key, parts);

        // This person may see the value but not change it: text, with no control.
        if (field.readOnly) wrapper.dataset.readOnly = "";
        if (field.readOnly && (field.kind === "custom" || field.kind === "list")) {
            const drawn = drawnNode(this.renderCustom!(this.customField(field)));
            parts.update = drawn.update;
            wrapper.append(drawn.node);
            return wrapper;
        }

        if (field.kind === "set" && !field.readOnly) {
            const legend = document.createElement("legend");
            legend.className = "field-label record-editor-label";
            legend.textContent = field.label;
            wrapper.append(legend);
            if (hint) wrapper.append(hint);
            wrapper.append(parts.errorAnchor);
            (field.options ?? []).forEach((option, index) => {
                const label = document.createElement("label");
                label.className = "record-editor-option";
                const box = document.createElement("input");
                box.type = "checkbox";
                if (index === 0) box.id = id;
                box.value = option.value;
                box.disabled = option.disabled ?? false;
                box.addEventListener("change", () => this.toggle(field, option.value, box.checked));
                parts.boxes.push(box);
                label.append(box, " ", option.label);
                wrapper.append(label);
            });
            parts.described = wrapper;
            return wrapper;
        }

        if (field.kind === "fixed" || field.readOnly) {
            const list = field.kind === "set";
            const label = document.createElement("span");
            label.className = "field-label record-editor-label";
            label.id = `${id}-label`;
            label.textContent = field.label;
            const fixed = document.createElement(list ? "ul" : "span");
            fixed.className = field.readOnly ? "record-editor-value" : "record-editor-fixed";
            fixed.id = id;
            fixed.setAttribute("aria-labelledby", list ? `${id}-label` : `${id}-label ${id}`);
            parts.fixed = fixed;
            wrapper.append(label, fixed);
            if (hint) wrapper.append(hint);
            return wrapper;
        }

        const label = document.createElement("label");
        if (field.kind === "checkbox") label.className = "record-editor-option";
        else {
            label.className = "field-label record-editor-label";
            label.htmlFor = id;
        }
        label.textContent = field.label;
        wrapper.append(label);
        if (hint) wrapper.append(hint);
        wrapper.append(parts.errorAnchor);

        if (field.kind === "custom" || field.kind === "list") {
            // Kept between two comments, so starting over can draw it again whatever node it is (a fragment included).
            const from = document.createComment("");
            const to = document.createComment("");
            wrapper.append(from, to);
            parts.redraw = () => {
                while (from.nextSibling !== to) from.nextSibling!.remove();
                const drawn = drawnNode(this.renderCustom!(this.customField(field)));
                parts.update = drawn.update;
                to.before(drawn.node);
            };
            parts.redraw();
            return wrapper;
        }

        let control: HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;
        const value = this._draft!.draft[field.key];
        if (field.kind === "paragraph") {
            control = document.createElement("textarea");
            control.className = "record-editor-textarea";
            // defaultValue too, so a form reset goes back to the opening value, not to empty.
            control.defaultValue = value;
        } else if (field.kind === "choice") {
            control = document.createElement("select");
            control.className = "record-editor-select";
            for (const option of field.options ?? []) {
                const element = document.createElement("option");
                element.value = option.value;
                element.textContent = option.label;
                element.disabled = option.disabled ?? false;
                element.defaultSelected = option.value === value;
                control.append(element);
            }
        } else {
            control = document.createElement("input");
            control.className = "record-editor-input";
            control.type = field.kind;
            if (field.kind === "checkbox") {
                control.className = "";
                control.defaultChecked = value === "true";
            } else control.defaultValue = value;
            if (field.kind === "number") control.step = "any";
        }
        control.id = id;
        for (const [name, attribute] of Object.entries(field.attributes ?? {})) {
            if (attribute === undefined || attribute === null || attribute === false) continue;
            control.setAttribute(name, attribute === true ? "" : String(attribute));
        }
        const read = () =>
            field.kind !== "checkbox"
                ? control.value
                : (control as HTMLInputElement).checked
                  ? "true"
                  : "";
        control.addEventListener(
            isInputKind(field.kind) || field.kind === "paragraph" ? "input" : "change",
            () => this._draft?.change(field.key, read()),
        );
        parts.control = control;
        parts.described = control;
        if (field.kind === "checkbox") label.prepend(control);
        else wrapper.append(control);
        return wrapper;
    }

    private actionContext(): RecordEditorActions {
        return { busy: this.working, confirm: () => this.confirm(), cancel: () => this.cancel() };
    }

    private buildActions(): Node {
        this.confirmButton = null;
        this.cancelButton = null;
        this.actionsUpdate = null;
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
        this.setOrRemove(this.form, "aria-busy", busy ? "true" : null);
        // aria-disabled, not disabled: focus stays on the button that was pressed.
        for (const button of [this.confirmButton, this.cancelButton])
            if (button) this.setOrRemove(button, "aria-disabled", busy ? "true" : null);
        this.actionsUpdate?.(this.actionContext());
    }

    private describedBy(field: RecordField<K>): string | undefined {
        const ids = [
            field.hint ? `${this.idOf(field.key)}-hint` : "",
            this._draft?.errors[field.key] ? `${this.idOf(field.key)}-error` : "",
        ].filter(Boolean);
        return ids.length ? ids.join(" ") : undefined;
    }

    private customField(field: RecordField<K>): RecordEditorCustomField<K> {
        const error = this._draft!.errors[field.key];
        return {
            field,
            value: this._draft!.draft[field.key],
            change: (next: string) => this._draft?.change(field.key, next),
            id: this.idOf(field.key),
            describedBy: this.describedBy(field),
            invalid: Boolean(error),
            error,
            label: field.label,
            hint: field.hint,
            hintId: `${this.idOf(field.key)}-hint`,
            errorId: `${this.idOf(field.key)}-error`,
            errorPrefix: undefined,
            readOnly: Boolean(field.readOnly),
        };
    }

    private listed(field: RecordField<K>, value: string): boolean {
        return value === "" || (field.options ?? []).some((option) => option.value === value);
    }

    /** Brings every control in line with the draft: values, errors and their links. */
    private sync(): void {
        const draft = this._draft;
        if (!draft) return;
        // draft.relabel gave the same draft new fields: draw them again, and leave focus in the field that had it.
        if (draft.fields !== this.fields) {
            const held = this.contains(document.activeElement) && document.activeElement!.id;
            this.build();
            if (held) document.getElementById(held)?.focus();
            return;
        }
        // After a cancel or a reset, a field the consumer draws is drawn again: it may hold text its value does not.
        const { start } = draft.snapshot();
        const startedOver = this.start !== start;
        this.start = start;
        if (draft.formErrors.length === 0) {
            this.formErrors?.remove();
            this.formErrors = null;
        } else {
            if (!this.formErrors) {
                this.formErrors = document.createElement("div");
                this.formErrors.className = "record-editor-error-summary";
                this.formErrors.tabIndex = -1;
                this.form?.prepend(this.formErrors);
            }
            this.formErrors.replaceChildren(
                ...draft.formErrors.map((message) => {
                    const text = document.createElement("p");
                    text.className = "field-error record-editor-error";
                    text.textContent = message;
                    return text;
                }),
            );
        }
        for (const parts of this.parts.values()) {
            const { field } = parts;
            const value = draft.draft[field.key];
            const error = draft.errors[field.key];

            // Out of the form, not just hidden: the draft neither validates nor patches a field visibleWhen hides.
            if (draft.hidden.includes(field.key)) parts.wrapper.remove();
            else if (!parts.wrapper.parentNode) parts.place.after(parts.wrapper);

            if (parts.fixed) {
                if (field.kind === "set")
                    parts.fixed.replaceChildren(
                        ...chosenOptions(field, value).map((option) => {
                            const item = document.createElement("li");
                            if (option.lang) item.lang = option.lang;
                            item.textContent = option.label;
                            return item;
                        }),
                    );
                else parts.fixed.textContent = valueText(field, value);
                continue;
            }
            if (parts.control instanceof HTMLSelectElement) {
                const select = parts.control;
                let unlisted = select.querySelector<HTMLOptionElement>("option[data-unlisted]");
                if (!this.listed(field, value)) {
                    // A retired value stays shown, distinct from none, until the person picks another.
                    if (!unlisted) {
                        unlisted = document.createElement("option");
                        unlisted.dataset.unlisted = "";
                        select.prepend(unlisted);
                    }
                    unlisted.value = value;
                    unlisted.textContent = field.unlistedLabel ? field.unlistedLabel(value) : value;
                } else unlisted?.remove();
                if (select.value !== value) select.value = value;
            } else if (parts.control && field.kind === "checkbox") {
                (parts.control as HTMLInputElement).checked = value === "true";
            } else if (parts.control && parts.control.value !== value) {
                parts.control.value = value;
            }
            if (parts.boxes.length) {
                const items = itemsOf(value);
                for (const box of parts.boxes) box.checked = items.includes(box.value);
            }

            if (error) {
                if (!parts.error) {
                    parts.error = document.createElement("p");
                    parts.error.className = "field-error record-editor-error";
                    parts.error.id = `${this.idOf(field.key)}-error`;
                    parts.errorAnchor.parentNode?.insertBefore(parts.error, parts.errorAnchor);
                }
                parts.error.textContent = error;
                parts.wrapper.setAttribute("data-invalid", "");
            } else {
                parts.error?.remove();
                parts.error = null;
                parts.wrapper.removeAttribute("data-invalid");
            }
            if (parts.described)
                this.setOrRemove(parts.described, "aria-describedby", this.describedBy(field));
            if (parts.control)
                this.setOrRemove(parts.control, "aria-invalid", error ? "true" : null);
            if (startedOver) parts.redraw?.();
            parts.update?.(this.customField(field));
        }
        if (startedOver) clearUnread(this, draft, (key) => this.idOf(key));
    }

    private toggle(field: RecordField<K>, item: string, checked: boolean): void {
        const draft = this._draft;
        if (!draft) return;
        const items = new Set(itemsOf(draft.draft[field.key]));
        if (checked) items.add(item);
        else items.delete(item);
        // Keep the options' order, so the value is stable whatever order the boxes were ticked in.
        const order = (field.options ?? []).map((option) => option.value);
        draft.change(
            field.key,
            valueOf([...items].sort((a, b) => order.indexOf(a) - order.indexOf(b))),
        );
    }
}
