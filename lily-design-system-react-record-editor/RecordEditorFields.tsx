// RecordEditorFields — the fields of a record draft and their errors, with no <form>, buttons or error summary, for a form
// you already have. RecordEditor draws its own fields with it, so they look and behave the same.
//
// Props:
//   draft — RecordDraft<K>, REQUIRED. Several RecordEditorFields may share one.
//   fields — only these fields, in the draft's order; a group brings its parts. Default: all.
//   renderCustom — (field: RecordEditorCustomField<K>) => ReactNode. Draws `custom` and `list` fields.
//   renderAdjacent — (field: RecordEditorCustomField<K>) => ReactNode. Drawn after each field's control (a Today button).
//   requiredText, optionalText — string. Put after the label of each field with `required: true`, or of every other field
//     when given, in your words ("(required)", "(optional)").
//   errorPrefix — string. Put before each error in its own span ("Error:").
//   renderCounter — (counter: RecordEditorCounter<K>) => ReactNode. Draws the count of each field with `characterCount`;
//     REQUIRED when one has it.
//   readOnly — boolean. Every value as selectable text, with no controls, errors or counts.
//   sections — RecordEditorSection<K>[]. Groups the fields under legends, some collapsible; every field once, in order.
//   idPrefix — the start of every control's id. Default: unique to this instance.
//   children, className, ...rest — onto the root <div class="record-editor-fields">.
//   ref — RecordEditorFieldsHandle. Call confirm() from your form's submit handler; with several on one draft, pass every
//     one's badInput() to draft.confirm instead.
//
// Accessibility: each control has its label, its hint, count and error linked with aria-describedby, and aria-invalid when
// in error. Errors are not live regions: focus goes to the first invalid control, which reads its error once.

import {
    Fragment,
    forwardRef,
    useEffect,
    useId,
    useImperativeHandle,
    useRef,
    useState,
    useSyncExternalStore,
    type HTMLAttributes,
    type ReactElement,
    type ReactNode,
    type Ref,
} from "react";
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

// An attribute given as a function is read again when its control takes focus: a date's `max` left open over
// midnight becomes the new today before the person picks.
function refreshAttributes(element: HTMLElement, field: Pick<RecordField<string>, "attributes">) {
    for (const [name, value] of Object.entries(field.attributes ?? {})) {
        if (typeof value !== "function") continue;
        const now = value();
        if (now === false) element.removeAttribute(name);
        else element.setAttribute(name, now === true ? "" : String(now));
    }
}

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

export type RecordEditorFieldsProps<K extends string> = Omit<
    HTMLAttributes<HTMLDivElement>,
    "children"
> & {
    draft: RecordDraft<K>;
    fields?: readonly K[];
    renderCustom?: (field: RecordEditorCustomField<K>) => ReactNode;
    renderAdjacent?: (field: RecordEditorCustomField<K>) => ReactNode;
    errorPrefix?: string;
    requiredText?: string;
    optionalText?: string;
    renderCounter?: (counter: RecordEditorCounter<K>) => ReactNode;
    readOnly?: boolean;
    sections?: readonly RecordEditorSection<K>[];
    idPrefix?: string;
    children?: ReactNode;
};

/** A message, after the error prefix when there is one. */
export function ErrorWords({ prefix, children }: { prefix?: string; children: string }) {
    return prefix ? (
        <>
            <span className="field-error-prefix record-editor-error-prefix">{prefix}</span>{" "}
            {children}
        </>
    ) : (
        <>{children}</>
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

function RecordEditorFieldsInner<K extends string>(
    props: RecordEditorFieldsProps<K>,
    ref: Ref<RecordEditorFieldsHandle<K>>,
) {
    const {
        draft,
        fields,
        renderCustom,
        renderAdjacent,
        errorPrefix,
        requiredText,
        optionalText,
        renderCounter,
        readOnly = false,
        sections,
        idPrefix,
        children,
        className,
        ...rest
    } = props;
    const uid = useId();
    const prefix = idPrefix ?? uid;
    const root = useRef<HTMLDivElement>(null);
    // The draft is an external store with a cached snapshot, so the form follows draft.change() from anywhere and
    // a new draft prop starts over.
    const snap = useSyncExternalStore(draft.subscribe, draft.snapshot, draft.snapshot);
    const own = fields
        ? draft.fields.filter((field) => fields.includes(field.partOf ?? field.key))
        : draft.fields;
    checkDrawn(props, own);
    // The fields to draw: visibleWhen hides the rest, and the draft neither validates nor patches those.
    const visible = own.filter((field) => !snap.hidden.includes(field.key));
    // A group draws its own parts.
    const shown = visible.filter((field) => field.partOf === undefined);

    const idOf = (key: string) => `${prefix}-${key}`;
    // An error between a group's parts is each part's error too: focus goes to a part, which must say what is wrong.
    const inError = (field: RecordField<K>) =>
        Boolean(snap.errors[field.key] ?? (field.partOf && snap.errors[field.partOf]));
    const describedBy = (field: RecordField<K>) =>
        [
            field.hint ? `${idOf(field.key)}-hint` : "",
            field.characterCount ? `${idOf(field.key)}-counter` : "",
            snap.errors[field.key] ? `${idOf(field.key)}-error` : "",
            field.partOf && snap.errors[field.partOf] ? `${idOf(field.partOf)}-error` : "",
        ]
            .filter(Boolean)
            .join(" ") || undefined;
    const listed = (field: RecordField<K>, value: string) =>
        value === "" || (field.options ?? []).some((option) => option.value === value);
    const customField = (field: RecordField<K>): RecordEditorCustomField<K> => ({
        field,
        value: snap.draft[field.key],
        change: (next: string) => draft.change(field.key, next),
        id: idOf(field.key),
        describedBy: describedBy(field),
        invalid: inError(field),
        error: snap.errors[field.key],
        label: field.label,
        hint: field.hint,
        hintId: `${idOf(field.key)}-hint`,
        errorId: `${idOf(field.key)}-error`,
        mark: fieldMark(field, { requiredText, optionalText, readOnly })?.text,
        errorPrefix,
        readOnly: readOnly || Boolean(field.readOnly),
    });

    // Focus after the next commit, so a control's new error is in its description when focus reads it.
    const afterCommit = useRef<(() => void) | null>(null);
    const [request, setRequest] = useState(0);
    useEffect(() => {
        const run = afterCommit.current;
        afterCommit.current = null;
        run?.();
    }, [request]);
    const next = (run: () => void) => {
        afterCommit.current = run;
        setRequest((n) => n + 1);
    };
    const focusNow = (key: K) => {
        const control = controlOf(root.current, key, idOf(key));
        // Nothing inside a closed <details> can take focus.
        const section = control?.closest<HTMLDetailsElement>("details.record-editor-section");
        if (section) section.open = true;
        control?.focus();
    };
    const openErrors = () => {
        for (const section of root.current?.querySelectorAll<HTMLDetailsElement>(
            "details.record-editor-section[data-invalid]",
        ) ?? [])
            section.open = true;
    };
    const focusErrors = (first: K) =>
        next(() => {
            openErrors();
            focusNow(first);
        });
    const badInput = () =>
        unreadInput(
            root.current,
            draft,
            idOf,
            own.map((field) => field.key),
        );
    useImperativeHandle(ref, () => ({
        confirm() {
            const result = draft.confirm({ badInput: badInput() });
            if (result.kind === "invalid" && result.first !== undefined) focusErrors(result.first);
            return result;
        },
        reject(errors, formErrors) {
            const first = draft.reject(errors, formErrors);
            if (first !== undefined) focusErrors(first);
            return first;
        },
        focusField: (key) => next(() => focusNow(key)),
        focusFirst() {
            const first = shown.find((field) => field.kind !== "fixed" && !field.readOnly);
            if (first) next(() => focusNow(first.key));
        },
        fieldId: (key) => controlOf(root.current, key, idOf(key))?.id || idOf(key),
        badInput,
        openErrors,
    }));

    // A control's function attributes are read again when it takes focus. A native listener, not onFocus: React hears focusin,
    // which WebKit does not send when a date or time control takes focus.
    useEffect(() => {
        const element = root.current;
        const refresh = ({ target }: FocusEvent) => {
            const field = draft.fields.find(
                ({ key, kind }) =>
                    kind !== "custom" && (target as Element).id === `${prefix}-${key}`,
            );
            if (field) refreshAttributes(target as HTMLElement, field);
        };
        element?.addEventListener("focus", refresh, true);
        return () => element?.removeEventListener("focus", refresh, true);
    }, [draft, prefix]);

    // After a cancel, a reset or a new draft, text the browser could not read (half a number) goes too.
    useEffect(() => {
        clearUnread(root.current, draft, (key) => `${prefix}-${key}`);
    }, [snap.start, draft, prefix]);

    function toggle(field: RecordField<K>, item: string, checked: boolean) {
        const items = new Set(itemsOf(snap.draft[field.key]));
        if (checked) items.add(item);
        else items.delete(item);
        // Keep the options' order, so the value is stable whatever order the boxes were ticked in.
        const order = (field.options ?? []).map((option) => option.value);
        draft.change(
            field.key,
            valueOf([...items].sort((a, b) => order.indexOf(a) - order.indexOf(b))),
        );
    }

    const labelOf = (field: RecordField<K>) => {
        const mark = fieldMark(field, { requiredText, optionalText, readOnly });
        return mark ? (
            <>
                {field.label} <span className={mark.className}>{mark.text}</span>
            </>
        ) : (
            field.label
        );
    };
    const hintOf = (field: RecordField<K>) =>
        field.hint ? (
            <p
                className="field-description record-editor-hint"
                id={`${idOf(field.key)}-hint`}
            >
                {field.hint}
            </p>
        ) : null;
    const errorOf = (field: RecordField<K>) => {
        const error = snap.errors[field.key];
        return error ? (
            <p
                className="field-error record-editor-error"
                id={`${idOf(field.key)}-error`}
            >
                <ErrorWords prefix={errorPrefix}>{error}</ErrorWords>
            </p>
        ) : null;
    };
    const countOf = (field: RecordField<K>) => {
        if (!field.characterCount || !renderCounter) return null;
        const { max, ...options } = field.characterCount;
        const id = idOf(field.key);
        // With a max, measureText always gives max and remaining.
        const counter = {
            key: field.key,
            id,
            ...measureText(snap.draft[field.key], max, options),
        } as RecordEditorCounter<K>;
        return (
            <div
                className="record-editor-counter"
                id={`${id}-counter`}
            >
                {renderCounter(counter)}
            </div>
        );
    };

    /** A field's control, or undefined for one the consumer draws. */
    function control(field: RecordField<K>) {
        const value = snap.draft[field.key];
        const common = {
            id: idOf(field.key),
            "aria-describedby": describedBy(field),
            "aria-invalid": inError(field) ? ("true" as const) : undefined,
        };
        const onChange = (event: { currentTarget: { value: string } }) =>
            draft.change(field.key, event.currentTarget.value);
        const attributes = resolveAttributes(field.attributes);
        if (field.kind === "checkbox")
            return (
                <input
                    type="checkbox"
                    {...common}
                    checked={value === "true"}
                    onChange={(event) =>
                        draft.change(field.key, event.currentTarget.checked ? "true" : "")
                    }
                    {...attributes}
                />
            );
        if (isInputKind(field.kind))
            return (
                <input
                    className="record-editor-input"
                    type={field.kind}
                    step={field.kind === "number" ? "any" : undefined}
                    {...common}
                    value={value}
                    onChange={onChange}
                    {...attributes}
                />
            );
        if (field.kind === "paragraph")
            return (
                <textarea
                    className="record-editor-textarea"
                    {...common}
                    value={value}
                    onChange={onChange}
                    {...attributes}
                />
            );
        if (field.kind === "choice")
            return (
                <select
                    className="record-editor-select"
                    {...common}
                    value={value}
                    onChange={onChange}
                    {...attributes}
                >
                    {!listed(field, value) && (
                        <option
                            value={value}
                            data-unlisted=""
                        >
                            {field.unlistedLabel?.(value) ?? value}
                        </option>
                    )}
                    {(field.options ?? []).map((option) => (
                        <option
                            key={option.value}
                            value={option.value}
                            disabled={option.disabled}
                            lang={option.lang}
                        >
                            {option.label}
                        </option>
                    ))}
                </select>
            );
        return <Fragment key={snap.start}>{renderCustom?.(customField(field))}</Fragment>;
    }

    /** A value as text named by its label: a fixed field, or one this person may see but not change. */
    function text(field: RecordField<K>, className: string) {
        const id = idOf(field.key);
        const value = snap.draft[field.key];
        return (
            <>
                <span
                    className="field-label record-editor-label"
                    id={`${id}-label`}
                >
                    {field.label}
                </span>
                {field.kind === "set" ? (
                    <ul
                        className={className}
                        id={id}
                        aria-labelledby={`${id}-label`}
                    >
                        {chosenOptions(field, value).map((option) => (
                            <li
                                key={option.value}
                                lang={option.lang}
                            >
                                {option.label}
                            </li>
                        ))}
                    </ul>
                ) : (
                    <span
                        className={className}
                        id={id}
                        aria-labelledby={`${id}-label ${id}`}
                    >
                        {valueText(field, value)}
                    </span>
                )}
                {hintOf(field)}
            </>
        );
    }

    function row(field: RecordField<K>): ReactElement {
        const id = idOf(field.key);
        const value = snap.draft[field.key];
        const wrapper = {
            className: "field record-editor-field",
            "data-key": field.key,
            "data-kind": field.kind,
            "data-required": isRequired(field, readOnly) ? "true" : undefined,
        };
        const invalid = snap.errors[field.key] ? "" : undefined;
        if (field.kind === "group")
            return (
                <fieldset
                    key={field.key}
                    {...wrapper}
                    data-invalid={invalid}
                    data-read-only={field.readOnly ? "" : undefined}
                    aria-describedby={field.hint ? `${id}-hint` : undefined}
                >
                    <legend className="field-label record-editor-label">{labelOf(field)}</legend>
                    {hintOf(field)}
                    {errorOf(field)}
                    {visible.filter((part) => part.partOf === field.key).map(row)}
                </fieldset>
            );
        if (readOnly || field.readOnly)
            return (
                <div
                    key={field.key}
                    {...wrapper}
                    data-read-only={field.readOnly ? "" : undefined}
                >
                    {drawn(field)
                        ? renderCustom?.(customField(field))
                        : text(field, "record-editor-value")}
                </div>
            );
        if (field.kind === "set")
            return (
                <fieldset
                    key={field.key}
                    {...wrapper}
                    data-invalid={invalid}
                    aria-describedby={describedBy(field)}
                >
                    <legend className="field-label record-editor-label">{labelOf(field)}</legend>
                    {hintOf(field)}
                    {errorOf(field)}
                    {(field.options ?? []).map((option, index) => (
                        <label
                            key={option.value}
                            className="record-editor-option"
                            lang={option.lang}
                        >
                            <input
                                type="checkbox"
                                id={index === 0 ? id : undefined}
                                value={option.value}
                                checked={itemsOf(value).includes(option.value)}
                                disabled={option.disabled}
                                onChange={(event) =>
                                    toggle(field, option.value, event.currentTarget.checked)
                                }
                            />
                            {option.label}
                        </label>
                    ))}
                    {renderAdjacent?.(customField(field))}
                </fieldset>
            );
        if (field.kind === "fixed")
            return (
                <div
                    key={field.key}
                    {...wrapper}
                >
                    {text(field, "record-editor-fixed")}
                </div>
            );
        const beside = renderAdjacent?.(customField(field));
        if (field.ownLabel)
            return (
                <div
                    key={field.key}
                    {...wrapper}
                    data-invalid={invalid}
                >
                    {control(field)}
                    {beside}
                </div>
            );
        const box = field.kind === "checkbox";
        return (
            <div
                key={field.key}
                {...wrapper}
                data-invalid={invalid}
            >
                {box ? (
                    <label className="record-editor-option">
                        {control(field)}
                        {labelOf(field)}
                    </label>
                ) : (
                    <label
                        className="field-label record-editor-label"
                        htmlFor={id}
                    >
                        {labelOf(field)}
                    </label>
                )}
                {hintOf(field)}
                {errorOf(field)}
                {renderAdjacent ? (
                    <div className="record-editor-control-row">
                        {box ? null : control(field)}
                        {beside}
                    </div>
                ) : box ? null : (
                    control(field)
                )}
                {countOf(field)}
            </div>
        );
    }

    function section({ key, legend, fields: keys, collapsible, open }: RecordEditorSection<K>) {
        const inside = shown.filter((field) => keys.includes(field.key));
        if (inside.length === 0) return null;
        const invalid = visible.some(
            (field) => keys.includes(field.partOf ?? field.key) && snap.errors[field.key],
        )
            ? ""
            : undefined;
        if (!collapsible)
            return (
                <fieldset
                    key={key}
                    className="record-editor-section"
                    data-section={key}
                    data-invalid={invalid}
                >
                    <legend className="record-editor-section-legend">{legend}</legend>
                    <div className="record-editor-section-fields">{inside.map(row)}</div>
                </fieldset>
            );
        const id = `${prefix}-section-${key}`;
        return (
            <details
                key={key}
                className="record-editor-section"
                data-section={key}
                data-invalid={invalid}
                open={open}
            >
                <summary
                    className="record-editor-section-legend"
                    id={id}
                >
                    {legend}
                </summary>
                <div
                    className="record-editor-section-fields"
                    role="group"
                    aria-labelledby={id}
                >
                    {inside.map(row)}
                </div>
            </details>
        );
    }

    return (
        <div
            {...rest}
            ref={root}
            className={className ? `record-editor-fields ${className}` : "record-editor-fields"}
        >
            {sections ? sections.map(section) : shown.map(row)}
            {children}
        </div>
    );
}

// forwardRef erases the type parameter, so restore the generic call signature.
export const RecordEditorFields = forwardRef(RecordEditorFieldsInner) as <K extends string>(
    props: RecordEditorFieldsProps<K> & { ref?: Ref<RecordEditorFieldsHandle<K>> },
) => ReactElement;
