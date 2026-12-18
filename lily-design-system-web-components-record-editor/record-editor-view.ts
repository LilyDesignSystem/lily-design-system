/**
 * RecordEditorView — draws a record draft's fields into one <div class="record-editor-fields"> and keeps them in line
 * with the draft. Internal: `<lily-record-editor>` and `<lily-record-editor-fields>` both draw with it, so the two
 * never differ (tasks.md P86-T6).
 */
import {
    checkSections,
    chosenOptions,
    clearUnread,
    fieldMark,
    isRequired,
    controlOf,
    isInputKind,
    itemsOf,
    resolveAttributes,
    unreadInput,
    valueOf,
    valueText,
    type RecordDraft,
    type RecordEditorCounter,
    type RecordEditorCustomField,
    type RecordEditorSection,
    type RecordField,
} from "./record-draft.js";
import { measureText } from "./text-length.js";

/** What a render function gives back: a node, or a node with a function that hears later changes. */
export type Drawn<T> = Node | { node: Node; update(value: T): void };

export function drawnNode<T>(drawn: Drawn<T>): { node: Node; update: ((value: T) => void) | null } {
    return drawn instanceof Node
        ? { node: drawn, update: null }
        : { node: drawn.node, update: drawn.update };
}

/** Puts a message in an element, after the error prefix when there is one. */
export function putError(element: HTMLElement, message: string, prefix: string | null): void {
    if (!prefix) {
        element.textContent = message;
        return;
    }
    const before = document.createElement("span");
    before.className = "field-error-prefix record-editor-error-prefix";
    before.textContent = prefix;
    element.replaceChildren(before, " ", message);
}

export function setOrRemove(
    element: Element,
    name: string,
    value: string | null | undefined,
): void {
    if (value === null || value === undefined || value === "") element.removeAttribute(name);
    else element.setAttribute(name, value);
}

/** The properties both elements share. */
export interface RecordEditorDrawing<K extends string> {
    renderCustom?: (field: RecordEditorCustomField<K>) => Drawn<RecordEditorCustomField<K>>;
    renderAdjacent?: (
        field: RecordEditorCustomField<K>,
    ) => Drawn<RecordEditorCustomField<K>> | null | undefined;
    renderCounter?: (counter: RecordEditorCounter<K>) => Drawn<RecordEditorCounter<K>>;
    sections?: readonly RecordEditorSection<K>[];
}

export interface RecordEditorViewOptions<K extends string> extends RecordEditorDrawing<K> {
    draft: RecordDraft<K>;
    idPrefix: string;
    fields?: readonly K[];
    errorPrefix: string | null;
    requiredText: string | null;
    optionalText: string | null;
    readOnly: boolean;
    /** The page's own nodes, kept after the fields. */
    extra: readonly Node[];
}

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
    updateBeside: ((field: RecordEditorCustomField<K>) => void) | null;
    /** Draws a `custom` or `list` field again, from its value. */
    redraw?: () => void;
    count?: () => void;
    error: HTMLElement | null;
}

interface SectionParts<K extends string> {
    section: RecordEditorSection<K>;
    element: HTMLElement;
    place: Text;
}

const isDrawn = <K extends string>(field: RecordField<K>) =>
    field.kind === "custom" || field.kind === "list";

export class RecordEditorView<K extends string> {
    readonly root = document.createElement("div");
    private readonly options: RecordEditorViewOptions<K>;
    private parts = new Map<string, FieldParts<K>>();
    private sections: SectionParts<K>[] = [];
    private fields: readonly RecordField<K>[] = [];
    private start = 0;

    constructor(options: RecordEditorViewOptions<K>) {
        this.options = options;
        this.check();
        this.root.className = "record-editor-fields";
        this.draw();
    }

    /** This view's fields, whether or not visibleWhen shows them now. */
    private get own(): readonly RecordField<K>[] {
        const { draft, fields } = this.options;
        return fields
            ? draft.fields.filter((field) => fields.includes(field.partOf ?? field.key))
            : draft.fields;
    }

    // A field drawn by the consumer needs the function that draws it; rendering nothing would hide the field.
    private check(): void {
        const { draft, fields, sections, readOnly, renderCustom, renderCounter } = this.options;
        const unknown = fields?.find((key) => !draft.fields.some((field) => field.key === key));
        if (unknown !== undefined)
            throw new Error(`RecordEditor: fields names "${unknown}", which is not a field`);
        const part = draft.fields.find((field) => field.partOf && fields?.includes(field.key));
        if (part)
            throw new Error(
                `RecordEditor: fields names "${part.key}", a part of "${part.partOf}"; name the group`,
            );
        const { own } = this;
        if (sections)
            checkSections(
                own.filter((field) => field.partOf === undefined),
                sections,
            );
        const undrawn = own.find((field) => isDrawn(field) && !renderCustom);
        if (undrawn)
            throw new Error(
                `RecordEditor: field "${undrawn.key}" is ${undrawn.kind} and no renderCustom draws it`,
            );
        const uncounted = readOnly
            ? undefined
            : own.find((field) => field.characterCount && !field.readOnly && !renderCounter);
        if (uncounted)
            throw new Error(
                `RecordEditor: field "${uncounted.key}" has characterCount and no renderCounter draws it`,
            );
    }

    private draw(): void {
        const { draft, sections, extra } = this.options;
        this.parts = new Map();
        this.sections = [];
        this.fields = draft.fields;
        this.start = draft.snapshot().start;
        const top = this.own.filter((field) => field.partOf === undefined);
        const rows = (fields: readonly RecordField<K>[]) =>
            fields.flatMap((field) => {
                const { place, wrapper } = this.buildField(field);
                return [place, wrapper];
            });
        const drawn = sections
            ? sections.flatMap((section) => {
                  const inside = top.filter((field) => section.fields.includes(field.key));
                  const { place, element } = this.buildSection(section, rows(inside));
                  return [place, element];
              })
            : rows(top);
        this.root.replaceChildren(...drawn, ...extra);
        this.sync();
    }

    private buildSection(section: RecordEditorSection<K>, rows: Node[]): SectionParts<K> {
        const element = document.createElement(section.collapsible ? "details" : "fieldset");
        element.className = "record-editor-section";
        element.dataset.section = section.key;
        const legend = document.createElement(section.collapsible ? "summary" : "legend");
        legend.className = "record-editor-section-legend";
        legend.textContent = section.legend;
        const fields = document.createElement("div");
        fields.className = "record-editor-section-fields";
        if (section.collapsible) {
            legend.id = this.idOf(`section-${section.key}`);
            fields.setAttribute("role", "group");
            fields.setAttribute("aria-labelledby", legend.id);
            (element as HTMLDetailsElement).open = section.open ?? false;
        }
        fields.append(...rows);
        element.append(legend, fields);
        const parts = { section, element, place: document.createTextNode("") };
        this.sections.push(parts);
        return parts;
    }

    private buildField(field: RecordField<K>): FieldParts<K> {
        const id = this.idOf(field.key);
        const hint = this.hintOf(field);
        const readOnly = this.options.readOnly || Boolean(field.readOnly);
        const grouped = field.kind === "group" || (field.kind === "set" && !readOnly);
        const parts: FieldParts<K> = {
            field,
            wrapper: document.createElement(grouped ? "fieldset" : "div"),
            place: document.createTextNode(""),
            errorAnchor: document.createTextNode(""),
            described: null,
            control: null,
            boxes: [],
            fixed: null,
            update: null,
            updateBeside: null,
            error: null,
        };
        const { wrapper } = parts;
        wrapper.className = "field record-editor-field";
        wrapper.dataset.key = field.key;
        wrapper.dataset.kind = field.kind;
        if (field.readOnly) wrapper.dataset.readOnly = "";
        if (isRequired(field, readOnly)) wrapper.dataset.required = "true";
        this.parts.set(field.key, parts);

        if (grouped) {
            const legend = document.createElement("legend");
            legend.className = "field-label record-editor-label";
            legend.append(...this.labelOf(field));
            wrapper.append(legend);
            if (hint) wrapper.append(hint);
            wrapper.append(parts.errorAnchor);
        }
        if (field.kind === "group") {
            if (hint) wrapper.setAttribute("aria-describedby", hint.id);
            for (const part of this.own.filter((each) => each.partOf === field.key)) {
                const { place, wrapper: row } = this.buildField(part);
                wrapper.append(place, row);
            }
            return parts;
        }

        // This person may see the value but not change it: text, with no control.
        if (readOnly && isDrawn(field)) {
            const drawn = drawnNode(this.options.renderCustom!(this.customField(field)));
            parts.update = drawn.update;
            wrapper.append(drawn.node);
            return parts;
        }

        if (grouped) {
            (field.options ?? []).forEach((option, index) => {
                const label = document.createElement("label");
                label.className = "record-editor-option";
                if (option.lang) label.lang = option.lang;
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
            wrapper.append(...this.beside(parts));
            parts.described = wrapper;
            return parts;
        }

        if (field.kind === "fixed" || readOnly) {
            const list = field.kind === "set";
            const label = document.createElement("span");
            label.className = "field-label record-editor-label";
            label.id = `${id}-label`;
            label.textContent = field.label;
            const fixed = document.createElement(list ? "ul" : "span");
            fixed.className = readOnly ? "record-editor-value" : "record-editor-fixed";
            fixed.id = id;
            fixed.setAttribute("aria-labelledby", list ? `${id}-label` : `${id}-label ${id}`);
            parts.fixed = fixed;
            wrapper.append(label, fixed);
            if (hint) wrapper.append(hint);
            return parts;
        }

        if (field.ownLabel) {
            wrapper.append(...this.buildDrawn(parts), ...this.beside(parts));
            return parts;
        }

        const checkbox = field.kind === "checkbox";
        const label = document.createElement("label");
        if (checkbox) label.className = "record-editor-option";
        else {
            label.className = "field-label record-editor-label";
            label.htmlFor = id;
        }
        label.append(...this.labelOf(field));
        wrapper.append(label);
        if (hint) wrapper.append(hint);
        wrapper.append(parts.errorAnchor);

        const control = isDrawn(field) ? this.buildDrawn(parts) : [this.buildControl(parts)];
        if (checkbox) label.prepend(...control);
        const inline = checkbox ? [] : control;
        if (this.options.renderAdjacent) {
            const row = document.createElement("div");
            row.className = "record-editor-control-row";
            row.append(...inline, ...this.beside(parts));
            wrapper.append(row);
        } else wrapper.append(...inline);
        if (field.characterCount) wrapper.append(this.buildCounter(parts));
        return parts;
    }

    /** A field's label, and the words after it that say whether it must be answered. */
    private labelOf(field: RecordField<K>): (Node | string)[] {
        const mark = fieldMark(field, this.options);
        if (!mark) return [field.label];
        const words = document.createElement("span");
        words.className = mark.className;
        words.textContent = mark.text;
        return [field.label, " ", words];
    }

    private hintOf(field: RecordField<K>): HTMLElement | null {
        if (!field.hint) return null;
        const hint = document.createElement("p");
        hint.className = "field-description record-editor-hint";
        hint.id = `${this.idOf(field.key)}-hint`;
        hint.textContent = field.hint;
        return hint;
    }

    private beside(parts: FieldParts<K>): Node[] {
        const beside = this.options.renderAdjacent?.(this.customField(parts.field));
        if (!beside) return [];
        const drawn = drawnNode(beside);
        parts.updateBeside = drawn.update;
        return [drawn.node];
    }

    private buildDrawn(parts: FieldParts<K>): Node[] {
        // Kept between two comments, so starting over can draw it again whatever node it is (a fragment included).
        const from = document.createComment("");
        const to = document.createComment("");
        const draw = () => {
            const drawn = drawnNode(this.options.renderCustom!(this.customField(parts.field)));
            parts.update = drawn.update;
            return drawn.node;
        };
        parts.redraw = () => {
            while (from.nextSibling !== to) from.nextSibling!.remove();
            to.before(draw());
        };
        return [from, draw(), to];
    }

    private buildCounter(parts: FieldParts<K>): HTMLElement {
        const { field } = parts;
        const { max, ...options } = field.characterCount!;
        const box = document.createElement("div");
        box.className = "record-editor-counter";
        box.id = `${this.idOf(field.key)}-counter`;
        let shown: string | undefined;
        let update: ((counter: RecordEditorCounter<K>) => void) | null = null;
        parts.count = () => {
            const value = this.options.draft.draft[field.key];
            if (value === shown) return;
            shown = value;
            // With a max, measureText always gives max and remaining.
            const counter = {
                key: field.key,
                id: this.idOf(field.key),
                ...measureText(value, max, options),
            } as RecordEditorCounter<K>;
            if (update) return update(counter);
            const drawn = drawnNode(this.options.renderCounter!(counter));
            update = drawn.update;
            box.replaceChildren(drawn.node);
        };
        return box;
    }

    private buildControl(parts: FieldParts<K>): HTMLElement {
        const { field } = parts;
        let control: HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;
        const value = this.options.draft.draft[field.key];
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
                if (option.lang) element.lang = option.lang;
                control.append(element);
            }
        } else {
            control = document.createElement("input");
            control.type = field.kind;
            if (field.kind === "checkbox") control.defaultChecked = value === "true";
            else {
                control.className = "record-editor-input";
                control.defaultValue = value;
            }
            if (field.kind === "number") control.step = "any";
        }
        control.id = this.idOf(field.key);
        // An attribute given as a function is read again when its control takes focus: a date's `max` left open over
        // midnight becomes the new today before the person picks.
        const setAttributes = () => {
            for (const [name, given] of Object.entries(resolveAttributes(field.attributes) ?? {})) {
                if (given === undefined || given === null || given === false)
                    control.removeAttribute(name);
                else control.setAttribute(name, given === true ? "" : String(given));
            }
        };
        setAttributes();
        control.addEventListener("focus", setAttributes);
        const read = () =>
            field.kind !== "checkbox"
                ? control.value
                : (control as HTMLInputElement).checked
                  ? "true"
                  : "";
        control.addEventListener(
            isInputKind(field.kind) || field.kind === "paragraph" ? "input" : "change",
            () => this.options.draft.change(field.key, read()),
        );
        parts.control = control;
        parts.described = control;
        return control;
    }

    /** Brings every control in line with the draft: values, errors and their links. */
    sync(): void {
        const { draft, errorPrefix } = this.options;
        if (draft.fields !== this.fields) return this.relabelled();
        // After a cancel or a reset, a field the consumer draws is drawn again: it may hold text its value does not.
        const { start } = draft.snapshot();
        const startedOver = this.start !== start;
        this.start = start;
        const shown = (field: RecordField<K>) => !draft.hidden.includes(field.key);
        // Out of the form, not just hidden: the draft neither validates nor patches a field visibleWhen hides.
        const place = (show: boolean, at: Text, element: HTMLElement) => {
            if (!show) element.remove();
            else if (!element.parentNode) at.after(element);
        };
        for (const { section, element, place: at } of this.sections) {
            const inside = this.own.filter((field) =>
                section.fields.includes(field.partOf ?? field.key),
            );
            place(inside.some(shown), at, element);
            element.toggleAttribute(
                "data-invalid",
                inside.some((field) => shown(field) && draft.errors[field.key]),
            );
        }
        for (const parts of this.parts.values()) {
            const { field } = parts;
            const value = draft.draft[field.key];
            const error = draft.errors[field.key];
            place(shown(field), parts.place, parts.wrapper);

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
                putError(parts.error, error, errorPrefix);
            } else {
                parts.error?.remove();
                parts.error = null;
            }
            parts.wrapper.toggleAttribute("data-invalid", Boolean(error));
            if (parts.described)
                setOrRemove(parts.described, "aria-describedby", this.describedBy(field));
            if (parts.control)
                setOrRemove(parts.control, "aria-invalid", this.inError(field) ? "true" : null);
            parts.count?.();
            if (startedOver) parts.redraw?.();
            parts.update?.(this.customField(field));
            parts.updateBeside?.(this.customField(field));
        }
        if (startedOver) clearUnread(this.root, draft, (key) => this.idOf(key));
    }

    // draft.relabel gave the same draft new fields: draw them again, leaving focus in the field that had it and each
    // section as open as it was.
    private relabelled(): void {
        const active = document.activeElement;
        const held = active && this.root.contains(active) ? active : null;
        const open = new Map(
            [...this.root.querySelectorAll<HTMLDetailsElement>("details[data-section]")].map(
                (section) => [section.dataset.section, section.open],
            ),
        );
        this.draw();
        for (const { element } of this.sections)
            if (element instanceof HTMLDetailsElement)
                element.open = open.get(element.dataset.section) ?? element.open;
        const back = held?.isConnected ? held : held?.id && document.getElementById(held.id);
        if (back instanceof HTMLElement) back.focus();
    }

    idOf(key: string): string {
        return `${this.options.idPrefix}-${key}`;
    }

    // An error between a group's parts is each part's error too: focus goes to a part, which must say what is wrong.
    private inError(field: RecordField<K>): boolean {
        const { errors } = this.options.draft;
        return Boolean(errors[field.key] ?? (field.partOf && errors[field.partOf]));
    }

    private describedBy(field: RecordField<K>): string | undefined {
        const { errors } = this.options.draft;
        const id = this.idOf(field.key);
        const ids = [
            field.hint ? `${id}-hint` : "",
            field.characterCount ? `${id}-counter` : "",
            errors[field.key] ? `${id}-error` : "",
            field.partOf && errors[field.partOf] ? `${this.idOf(field.partOf)}-error` : "",
        ].filter(Boolean);
        return ids.length ? ids.join(" ") : undefined;
    }

    private customField(field: RecordField<K>): RecordEditorCustomField<K> {
        const { draft, errorPrefix, readOnly } = this.options;
        const id = this.idOf(field.key);
        return {
            field,
            value: draft.draft[field.key],
            change: (next: string) => draft.change(field.key, next),
            id,
            describedBy: this.describedBy(field),
            invalid: this.inError(field),
            error: draft.errors[field.key],
            label: field.label,
            hint: field.hint,
            hintId: `${id}-hint`,
            errorId: `${id}-error`,
            mark: fieldMark(field, this.options)?.text,
            errorPrefix: errorPrefix ?? undefined,
            readOnly: readOnly || Boolean(field.readOnly),
        };
    }

    private listed(field: RecordField<K>, value: string): boolean {
        return value === "" || (field.options ?? []).some((option) => option.value === value);
    }

    private toggle(field: RecordField<K>, item: string, checked: boolean): void {
        const { draft } = this.options;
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

    fieldId(key: K): string {
        return controlOf(this.root, key, this.idOf(key))?.id || this.idOf(key);
    }

    focusField(key: K): void {
        const control = controlOf(this.root, key, this.idOf(key));
        // Nothing inside a closed <details> can take focus.
        const section = control?.closest<HTMLDetailsElement>("details.record-editor-section");
        if (section) section.open = true;
        control?.focus();
    }

    focusFirst(): void {
        const { draft } = this.options;
        const first = this.own.find(
            (field) =>
                field.partOf === undefined &&
                field.kind !== "fixed" &&
                !field.readOnly &&
                !draft.hidden.includes(field.key),
        );
        if (first) this.focusField(first.key);
    }

    openErrors(): void {
        for (const { element } of this.sections)
            if (element instanceof HTMLDetailsElement && element.hasAttribute("data-invalid"))
                element.open = true;
    }

    badInput(): K[] {
        return unreadInput(
            this.root,
            this.options.draft,
            (key) => this.idOf(key),
            this.own.map((field) => field.key),
        );
    }
}
