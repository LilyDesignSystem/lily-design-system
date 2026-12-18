// RecordEditorFields — the fields of a record draft and their errors, with no <form>, buttons or error summary, for a form
// you already have. RecordEditor draws its own fields with it, so they look and behave the same.
//
// Props:
//   draft — RecordDraft<K>, REQUIRED. Several RecordEditorFields may share one.
//   fields — only these fields, in the draft's order; a group brings its parts. Default: all.
//   renderCustom — (field: RecordEditorCustomField<K>) => JSX.Element. Draws `custom` and `list` fields.
//   renderAdjacent — (field: RecordEditorCustomField<K>) => JSX.Element. Drawn after each field's control (a Today button).
//   requiredText, optionalText — string. Put after the label of each field with `required: true`, or of every other field
//     when given, in your words ("(required)", "(optional)").
//   errorPrefix — string. Put before each error in its own span ("Error:").
//   renderCounter — (counter: RecordEditorCounter<K>) => JSX.Element. Draws the count of each field with `characterCount`;
//     REQUIRED when one has it.
//   readOnly — boolean. Every value as selectable text, with no controls, errors or counts.
//   sections — RecordEditorSection<K>[]. Groups the fields under legends, some collapsible; every field once, in order.
//   idPrefix — the start of every control's id. Default: unique to this instance.
//   children, class, ...rest — onto the root <div class="record-editor-fields">.
//   ref — (handle: RecordEditorFieldsHandle<K>) => void. Call confirm() from your form's submit handler; with several on one draft, pass every
//     one's badInput() to draft.confirm instead.
//
// Accessibility: each control has its label, its hint, count and error linked with aria-describedby, and aria-invalid when
// in error. Errors are not live regions: focus goes to the first invalid control, which reads its error once.

import type { JSX } from "@solidjs/web";
import {
    createEffect,
    createMemo,
    createSignal,
    createUniqueId,
    flush,
    For,
    omit,
    Show,
    untrack,
} from "solid-js";
import { measureText } from "./text-length";
import {
    checkSections,
    chosenOptions,
    clearUnread,
    controlOf,
    isInputKind,
    itemsOf,
    resolveAttributes,
    fieldMark,
    isRequired,
    unreadInput,
    valueOf,
    valueText,
    type RecordDraft,
    type RecordDraftResult,
    type RecordEditorCounter,
    type RecordEditorCustomField,
    type RecordEditorSection,
    type RecordField,
} from "./record-draft";

export interface RecordEditorFieldsHandle<K extends string = string> {
    /** Validates the draft, shows the errors and focuses the first; returns the draft's result. */
    confirm(): RecordDraftResult<K>;
    /** Shows a refused write's errors (draft.reject) and focuses the first; returns its key. */
    reject(
        errors: Partial<Record<K, string>>,
        formErrors?: string | readonly string[],
    ): K | undefined;
    /** Moves focus to a field's control (the first of several), opening its section if it is closed. */
    focusField(key: K): void;
    /** Moves focus to the first shown field that can be edited, as after "Add and start another". */
    focusFirst(): void;
    /** The DOM id of a field's control (the first of several), for a link from an error summary. */
    fieldId(key: K): string;
    /** The fields here holding text their value does not have (a date half typed), for draft.confirm({ badInput }). */
    badInput(): K[];
    /** Opens each closed section with an error, which would otherwise go unseen. Call it once the errors are drawn. */
    openErrors(): void;
}

export interface RecordEditorFieldsProps<K extends string> {
    draft: RecordDraft<K>;
    fields?: readonly K[];
    renderCustom?: (field: RecordEditorCustomField<K>) => JSX.Element;
    renderAdjacent?: (field: RecordEditorCustomField<K>) => JSX.Element;
    errorPrefix?: string;
    requiredText?: string;
    optionalText?: string;
    renderCounter?: (counter: RecordEditorCounter<K>) => JSX.Element;
    readOnly?: boolean;
    sections?: readonly RecordEditorSection<K>[];
    idPrefix?: string;
    children?: JSX.Element;
    ref?: (handle: RecordEditorFieldsHandle<K>) => void;
    class?: string;
    [key: string]: unknown;
}

/** A message, after the error prefix when there is one. */
export function ErrorWords(props: { prefix?: string; children: string }) {
    return (
        <>
            <Show when={props.prefix}>
                <span class="field-error-prefix record-editor-error-prefix">
                    {props.prefix}
                </span>{" "}
            </Show>
            {props.children}
        </>
    );
}

const drawn = (field: { kind: string }) => field.kind === "custom" || field.kind === "list";

/** Throws on fields or sections that cannot be drawn: rendering nothing would hide a field. */
function checkDrawn<K extends string>(
    { draft, fields, renderCustom, renderCounter, readOnly, sections }: RecordEditorFieldsProps<K>,
    own: readonly RecordField<K>[],
) {
    const unknown = fields?.find((key) => !draft.fields.some((field) => field.key === key));
    if (unknown !== undefined)
        throw new Error(`RecordEditor: fields names "${unknown}", which is not a field`);
    const part = draft.fields.find((field) => field.partOf && fields?.includes(field.key));
    if (part)
        throw new Error(
            `RecordEditor: fields names "${part.key}", a part of "${part.partOf}"; name the group`,
        );
    if (sections)
        checkSections(
            own.filter((field) => field.partOf === undefined),
            sections,
        );
    const undrawn = own.find((field) => drawn(field) && !renderCustom);
    if (undrawn)
        throw new Error(
            `RecordEditor: field "${undrawn.key}" is ${undrawn.kind} and no renderCustom draws it`,
        );
    const uncounted =
        !readOnly && own.find((field) => field.characterCount && !field.readOnly && !renderCounter);
    if (uncounted)
        throw new Error(
            `RecordEditor: field "${uncounted.key}" has characterCount and no renderCounter draws it`,
        );
}

export function RecordEditorFields<K extends string>(props: RecordEditorFieldsProps<K>) {
    const rest = omit(
        props,
        "draft",
        "fields",
        "renderCustom",
        "renderAdjacent",
        "errorPrefix",
        "requiredText",
        "optionalText",
        "renderCounter",
        "readOnly",
        "sections",
        "idPrefix",
        "children",
        "ref",
        "class",
    );
    // Before anything reactive: a throw after that is reported a second time, as unhandled.
    untrack(() => {
        const { draft, fields } = props;
        checkDrawn(
            props,
            fields
                ? draft.fields.filter((field) => fields.includes(field.partOf ?? field.key))
                : draft.fields,
        );
    });
    // createUniqueId is stable across server and client render, so the ids survive hydration.
    const uid = `record-editor-${createUniqueId()}`;
    let root: HTMLDivElement | undefined;

    // The draft is an external store: a signal derived from the draft prop (a new draft starts over), written on
    // every change, so the form shows draft.change() from anywhere.
    const [snap, setSnap] = createSignal(() => props.draft.snapshot());
    createEffect(
        () => props.draft,
        (draft) => draft.subscribe(() => setSnap(draft.snapshot())),
    );
    // Followed through the snapshot: draft.relabel gives the same draft new fields, which are drawn again.
    const all = createMemo(() => {
        snap();
        return props.draft.fields;
    });
    const own = createMemo(() => {
        const list = props.fields;
        return list ? all().filter((field) => list.includes(field.partOf ?? field.key)) : all();
    });
    const shows = (field: RecordField<K>) => !snap().hidden.includes(field.key);
    // A group draws its own parts.
    const top = createMemo(() => own().filter((field) => field.partOf === undefined));

    const idOf = (key: string) => `${props.idPrefix ?? uid}-${key}`;
    // An error between a group's parts is each part's error too: focus goes to a part, which must say what is wrong.
    const inError = (field: RecordField<K>) =>
        Boolean(snap().errors[field.key] ?? (field.partOf && snap().errors[field.partOf]));
    const describedBy = (field: RecordField<K>) =>
        [
            field.hint ? `${idOf(field.key)}-hint` : "",
            field.characterCount ? `${idOf(field.key)}-counter` : "",
            snap().errors[field.key] ? `${idOf(field.key)}-error` : "",
            field.partOf && snap().errors[field.partOf] ? `${idOf(field.partOf)}-error` : "",
        ]
            .filter(Boolean)
            .join(" ") || undefined;
    const listed = (field: RecordField<K>, value: string) =>
        value === "" || (field.options ?? []).some((option) => option.value === value);
    const customField = (field: RecordField<K>): RecordEditorCustomField<K> => ({
        field,
        get value() {
            return snap().draft[field.key];
        },
        change: (next: string) => props.draft.change(field.key, next),
        get id() {
            return idOf(field.key);
        },
        get describedBy() {
            return describedBy(field);
        },
        get invalid() {
            return inError(field);
        },
        get error() {
            return snap().errors[field.key];
        },
        label: field.label,
        hint: field.hint,
        get hintId() {
            return `${idOf(field.key)}-hint`;
        },
        get errorId() {
            return `${idOf(field.key)}-error`;
        },
        get mark() {
            return fieldMark(field, props)?.text;
        },
        get errorPrefix() {
            return props.errorPrefix;
        },
        get readOnly() {
            return Boolean(props.readOnly || field.readOnly);
        },
    });

    // After a cancel, a reset or a new draft, text the browser could not read (half a number) goes too.
    // Solid runs this after every change of the snapshot, so what started is compared: an error must not wipe what was typed.
    createEffect(
        () => ({ draft: props.draft, start: snap().start }),
        ({ draft, start }, before) => {
            if (before?.draft !== draft || before.start !== start) clearUnread(root, draft, idOf);
        },
    );

    // Each applies the pending update first, so a control's new error is in its description when focus reads it.
    function focusField(key: K) {
        flush();
        const control = controlOf(root, key, idOf(key));
        // Nothing inside a closed <details> can take focus.
        const section = control?.closest<HTMLDetailsElement>("details.record-editor-section");
        if (section) section.open = true;
        control?.focus();
    }
    function openErrors() {
        flush();
        for (const section of root?.querySelectorAll<HTMLDetailsElement>(
            "details.record-editor-section[data-invalid]",
        ) ?? [])
            section.open = true;
    }
    function focusErrors(first: K) {
        openErrors();
        focusField(first);
    }
    const badInput = () =>
        unreadInput(
            root,
            props.draft,
            idOf,
            own().map((field) => field.key),
        );
    props.ref?.({
        confirm() {
            const result = props.draft.confirm({ badInput: badInput() });
            if (result.kind === "invalid" && result.first !== undefined) focusErrors(result.first);
            return result;
        },
        reject(errors, formErrors) {
            const first = props.draft.reject(errors, formErrors);
            if (first !== undefined) focusErrors(first);
            return first;
        },
        focusField,
        focusFirst() {
            flush();
            const first = top().find(
                (field) => shows(field) && field.kind !== "fixed" && !field.readOnly,
            );
            if (first) focusField(first.key);
        },
        fieldId: (key) => controlOf(root, key, idOf(key))?.id || idOf(key),
        badInput,
        openErrors,
    });

    // An attribute given as a function is read again when its control takes focus: a date's `max` left open over
    // midnight becomes the new today before the person picks.
    function refreshAttributes(element: HTMLElement, field: RecordField<K>) {
        for (const [name, value] of Object.entries(field.attributes ?? {})) {
            if (typeof value !== "function") continue;
            const now = value();
            if (now === false) element.removeAttribute(name);
            else element.setAttribute(name, now === true ? "" : String(now));
        }
    }

    function toggle(field: RecordField<K>, item: string, checked: boolean) {
        const items = new Set(itemsOf(snap().draft[field.key]));
        if (checked) items.add(item);
        else items.delete(item);
        // Keep the options' order, so the value is stable whatever order the boxes were ticked in.
        const order = (field.options ?? []).map((option) => option.value);
        props.draft.change(
            field.key,
            valueOf([...items].sort((a, b) => order.indexOf(a) - order.indexOf(b))),
        );
    }

    const labelOf = (field: RecordField<K>) => (
        <>
            {field.label}
            <Show when={fieldMark(field, props)}>
                {(mark) => (
                    <>
                        {" "}
                        <span class={mark().className}>{mark().text}</span>
                    </>
                )}
            </Show>
        </>
    );
    const must = (field: RecordField<K>) =>
        isRequired(field, props.readOnly) ? "true" : undefined;
    const hintOf = (field: RecordField<K>) => (
        <Show when={field.hint}>
            <p
                class="field-description record-editor-hint"
                id={`${idOf(field.key)}-hint`}
            >
                {field.hint}
            </p>
        </Show>
    );
    const errorOf = (field: RecordField<K>) => (
        <Show when={snap().errors[field.key]}>
            <p
                class="field-error record-editor-error"
                id={`${idOf(field.key)}-error`}
            >
                <ErrorWords prefix={props.errorPrefix}>{snap().errors[field.key]!}</ErrorWords>
            </p>
        </Show>
    );
    function countOf(field: RecordField<K>) {
        if (!field.characterCount) return null;
        const { max, ...options } = field.characterCount;
        const measured = createMemo(() => measureText(snap().draft[field.key], max, options));
        // With a max, measureText always gives max and remaining. Getters, so a drawn count follows the typing.
        const counter = {
            key: field.key,
            get id() {
                return idOf(field.key);
            },
            max,
            get count() {
                return measured().count;
            },
            get remaining() {
                return measured().remaining!;
            },
            get over() {
                return measured().over;
            },
        } as RecordEditorCounter<K>;
        return (
            <div
                class="record-editor-counter"
                id={`${idOf(field.key)}-counter`}
            >
                {props.renderCounter?.(counter)}
            </div>
        );
    }

    /** A field's control, or what the consumer draws for it. */
    function control(field: RecordField<K>) {
        const value = () => snap().draft[field.key];
        const common = () => ({
            id: idOf(field.key),
            "aria-describedby": describedBy(field),
            "aria-invalid": inError(field) ? ("true" as const) : undefined,
        });
        const onFocus = (event: FocusEvent) =>
            refreshAttributes(event.currentTarget as HTMLElement, field);
        const change = (event: Event) =>
            props.draft.change(
                field.key,
                (event.currentTarget as HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement)
                    .value,
            );
        const attributes = resolveAttributes(field.attributes);
        if (field.kind === "checkbox")
            return (
                <input
                    type="checkbox"
                    {...common()}
                    checked={value() === "true"}
                    defaultChecked={value() === "true"}
                    onChange={(event) =>
                        props.draft.change(field.key, event.currentTarget.checked ? "true" : "")
                    }
                    onFocus={onFocus}
                    {...attributes}
                />
            );
        if (isInputKind(field.kind)) {
            // Written only when it differs: half a number or date reads as blank, and writing that blank would wipe it.
            let input: HTMLInputElement | undefined;
            const initial = untrack(value);
            createEffect(value, (now) => {
                if (input && input.value !== now) input.value = now;
            });
            return (
                <input
                    class="record-editor-input"
                    type={field.kind}
                    step={field.kind === "number" ? "any" : undefined}
                    {...common()}
                    ref={(element) => {
                        input = element;
                    }}
                    defaultValue={initial}
                    onInput={change}
                    onFocus={onFocus}
                    {...attributes}
                />
            );
        }
        if (field.kind === "paragraph")
            return (
                <textarea
                    class="record-editor-textarea"
                    {...common()}
                    value={value()}
                    defaultValue={value()}
                    onInput={change}
                    onFocus={onFocus}
                    {...attributes}
                />
            );
        if (field.kind === "choice")
            return (
                <select
                    class="record-editor-select"
                    {...common()}
                    value={value()}
                    onChange={change}
                    onFocus={onFocus}
                    {...attributes}
                >
                    {!listed(field, value()) && (
                        <option
                            value={value()}
                            data-unlisted=""
                        >
                            {field.unlistedLabel?.(value()) ?? value()}
                        </option>
                    )}
                    {(field.options ?? []).map((option) => (
                        <option
                            value={option.value}
                            disabled={option.disabled}
                            lang={option.lang}
                        >
                            {option.label}
                        </option>
                    ))}
                </select>
            );
        return (
            <Show
                keyed
                when={snap().start}
            >
                {(_start) => props.renderCustom?.(customField(field))}
            </Show>
        );
    }

    /** A value as text named by its label: a fixed field, or one this person may see but not change. */
    function text(field: RecordField<K>, className: string) {
        const value = () => snap().draft[field.key];
        return (
            <>
                <span
                    class="field-label record-editor-label"
                    id={`${idOf(field.key)}-label`}
                >
                    {field.label}
                </span>
                {field.kind === "set" ? (
                    <ul
                        class={className}
                        id={idOf(field.key)}
                        aria-labelledby={`${idOf(field.key)}-label`}
                    >
                        {chosenOptions(field, value()).map((option) => (
                            <li lang={option.lang}>{option.label}</li>
                        ))}
                    </ul>
                ) : (
                    <span
                        class={className}
                        id={idOf(field.key)}
                        aria-labelledby={`${idOf(field.key)}-label ${idOf(field.key)}`}
                    >
                        {valueText(field, value())}
                    </span>
                )}
                {hintOf(field)}
            </>
        );
    }

    /** A field that can be edited, inside its wrapper. */
    function editable(field: RecordField<K>) {
        const invalid = () => (snap().errors[field.key] ? "" : undefined);
        const beside = () => props.renderAdjacent?.(customField(field));
        if (field.kind === "set")
            return (
                <fieldset
                    class="field record-editor-field"
                    data-key={field.key}
                    data-kind={field.kind}
                    data-required={must(field)}
                    data-invalid={invalid()}
                    aria-describedby={describedBy(field)}
                >
                    <legend class="field-label record-editor-label">{labelOf(field)}</legend>
                    {hintOf(field)}
                    {errorOf(field)}
                    {(field.options ?? []).map((option, index) => (
                        <label
                            class="record-editor-option"
                            lang={option.lang}
                        >
                            <input
                                type="checkbox"
                                id={index === 0 ? idOf(field.key) : undefined}
                                value={option.value}
                                checked={itemsOf(snap().draft[field.key]).includes(option.value)}
                                defaultChecked={itemsOf(snap().draft[field.key]).includes(
                                    option.value,
                                )}
                                disabled={option.disabled}
                                onChange={(event) =>
                                    toggle(field, option.value, event.currentTarget.checked)
                                }
                            />
                            {option.label}
                        </label>
                    ))}
                    {beside()}
                </fieldset>
            );
        if (field.kind === "fixed")
            return (
                <div
                    class="field record-editor-field"
                    data-key={field.key}
                    data-kind={field.kind}
                >
                    {text(field, "record-editor-fixed")}
                </div>
            );
        const box = field.kind === "checkbox";
        return (
            <div
                class="field record-editor-field"
                data-key={field.key}
                data-kind={field.kind}
                data-required={must(field)}
                data-invalid={invalid()}
            >
                {field.ownLabel ? (
                    <>
                        {control(field)}
                        {beside()}
                    </>
                ) : (
                    <>
                        {box ? (
                            <label class="record-editor-option">
                                {control(field)}
                                {labelOf(field)}
                            </label>
                        ) : (
                            <label
                                class="field-label record-editor-label"
                                for={idOf(field.key)}
                            >
                                {labelOf(field)}
                            </label>
                        )}
                        {hintOf(field)}
                        {errorOf(field)}
                        {untrack(() => props.renderAdjacent) ? (
                            <div class="record-editor-control-row">
                                {box ? null : control(field)}
                                {beside()}
                            </div>
                        ) : box ? null : (
                            control(field)
                        )}
                        {countOf(field)}
                    </>
                )}
            </div>
        );
    }

    /** Drawn while visibleWhen shows it: the draft neither validates nor patches a hidden field. */
    function row(field: RecordField<K>): JSX.Element {
        return (
            <Show when={shows(field)}>
                {field.kind === "group" ? (
                    <fieldset
                        class="field record-editor-field"
                        data-key={field.key}
                        data-kind={field.kind}
                        data-required={must(field)}
                        data-invalid={snap().errors[field.key] ? "" : undefined}
                        data-read-only={field.readOnly ? "" : undefined}
                        aria-describedby={field.hint ? `${idOf(field.key)}-hint` : undefined}
                    >
                        <legend class="field-label record-editor-label">{labelOf(field)}</legend>
                        {hintOf(field)}
                        {errorOf(field)}
                        <For each={own().filter((part) => part.partOf === field.key)}>{row}</For>
                    </fieldset>
                ) : (
                    <Show
                        when={props.readOnly || field.readOnly}
                        fallback={editable(field)}
                    >
                        <div
                            class="field record-editor-field"
                            data-key={field.key}
                            data-kind={field.kind}
                            data-read-only={field.readOnly ? "" : undefined}
                        >
                            {drawn(field)
                                ? props.renderCustom?.(customField(field))
                                : text(field, "record-editor-value")}
                        </div>
                    </Show>
                )}
            </Show>
        );
    }

    function section(each: RecordEditorSection<K>) {
        const inside = createMemo(() => top().filter((field) => each.fields.includes(field.key)));
        const invalid = () =>
            own().some(
                (field) =>
                    shows(field) &&
                    each.fields.includes(field.partOf ?? field.key) &&
                    snap().errors[field.key],
            )
                ? ""
                : undefined;
        const id = () => `${props.idPrefix ?? uid}-section-${each.key}`;
        return (
            <Show when={inside().some(shows)}>
                {each.collapsible ? (
                    <details
                        class="record-editor-section"
                        data-section={each.key}
                        data-invalid={invalid()}
                        open={each.open}
                    >
                        <summary
                            class="record-editor-section-legend"
                            id={id()}
                        >
                            {each.legend}
                        </summary>
                        <div
                            class="record-editor-section-fields"
                            role="group"
                            aria-labelledby={id()}
                        >
                            <For each={inside()}>{row}</For>
                        </div>
                    </details>
                ) : (
                    <fieldset
                        class="record-editor-section"
                        data-section={each.key}
                        data-invalid={invalid()}
                    >
                        <legend class="record-editor-section-legend">{each.legend}</legend>
                        <div class="record-editor-section-fields">
                            <For each={inside()}>{row}</For>
                        </div>
                    </fieldset>
                )}
            </Show>
        );
    }

    return (
        <div
            {...rest}
            ref={(element) => {
                root = element;
            }}
            class={props.class ? `record-editor-fields ${props.class}` : "record-editor-fields"}
        >
            <Show
                when={props.sections}
                fallback={<For each={top()}>{row}</For>}
            >
                <For each={props.sections}>{section}</For>
            </Show>
            {props.children}
        </div>
    );
}
