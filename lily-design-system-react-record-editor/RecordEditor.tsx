// RecordEditor — the form body of a record editor: the fields of one record, a local draft, and a confirmation
// that returns only what changed. It never reads or writes a data source.
//
// Props:
//   draft — RecordDraft<K>, REQUIRED. From createRecordDraft(fields, values), made by the caller when the editor
//     opens (useState(() => createRecordDraft(...))). Pass a new draft to start again; a refresh of the caller's data
//     must not make a new one.
//   label — string, REQUIRED. Accessible name of the <form>.
//   confirmLabel, cancelLabel — string. The two buttons' text; REQUIRED unless `renderActions` is given.
//   busy — boolean, default false. While true the form ignores confirm and cancel, keeps focus where it is (the
//     buttons are aria-disabled, not disabled), and sets aria-busy.
//   onPendingChange — (pending: boolean) => void. Called on mount and when a promise onConfirm returned starts or settles:
//     give it to the dialog around the editor as its `busy`. onConfirm may return, or promise, what became of the
//     confirmation, { saved?, errors?, formErrors? }; until it settles the editor is busy. Nothing returned, nothing assumed.
//   onConfirm — (result: { kind: "done"; patch; base }) => void. After a valid confirmation. An unchanged edit has
//     an empty patch: stage nothing.
//   onInvalid — (result: { kind: "invalid"; first; errors }) => void. After an invalid one; focus is already on the
//     first invalid control.
//   onCancel — () => void. After Cancel; the draft is back to its opening values.
//   renderCustom — (field: RecordEditorCustomField<K>) => ReactNode. Draws `custom` and `list` fields.
//   renderActions — (actions: RecordEditorActions) => ReactNode. Replaces the two default buttons.
//   children — content after the fields, before the actions.
//   className, ...rest — onto the <form>.
//   ref — RecordEditorHandle: focusField(key), focusFirst(), reject(errors, formErrors?).
//
// Keyboard: Enter in a text field confirms (native form submission); Tab moves through the fields. The form handles
// no Escape: a nested widget handles its own first, and the surrounding dialog owns closing.
//
// Accessibility: each control has a <label htmlFor>, its hint and error linked with aria-describedby, and
// aria-invalid when in error. Errors are not live regions: an invalid confirmation moves focus to the first invalid
// control, which reads its error once.

import {
    Fragment,
    forwardRef,
    useEffect,
    useId,
    useImperativeHandle,
    useRef,
    useState,
    useSyncExternalStore,
    type FormEvent,
    type FormHTMLAttributes,
    type ReactElement,
    type ReactNode,
    type Ref,
} from "react";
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
} from "./record-draft";

export interface RecordEditorHandle<K extends string = string> {
    /** Moves focus to a field's control (the first of several). */
    focusField(key: K): void;
    /** Moves focus to the first field that is not fixed, as after "Add and start another". */
    focusFirst(): void;
    /** Shows a refused write's errors (draft.reject), the form's own above the fields, and focuses them. */
    reject(
        errors: Partial<Record<K, string>>,
        formErrors?: string | readonly string[],
    ): K | undefined;
}

export type RecordEditorProps<K extends string> = Omit<
    FormHTMLAttributes<HTMLFormElement>,
    "onSubmit" | "children"
> & {
    draft: RecordDraft<K>;
    label: string;
    confirmLabel?: string;
    cancelLabel?: string;
    busy?: boolean;
    onConfirm?: RecordEditorConfirmHandler<K>;
    onPendingChange?: (pending: boolean) => void;
    onInvalid?: (result: Extract<RecordDraftResult<K>, { kind: "invalid" }>) => void;
    onCancel?: () => void;
    renderCustom?: (field: RecordEditorCustomField<K>) => ReactNode;
    renderActions?: (actions: RecordEditorActions) => ReactNode;
    children?: ReactNode;
};

function RecordEditorInner<K extends string>(
    {
        draft,
        label,
        confirmLabel,
        cancelLabel,
        busy = false,
        onConfirm,
        onPendingChange,
        onInvalid,
        onCancel,
        renderCustom,
        renderActions,
        children,
        className = "",
        ...rest
    }: RecordEditorProps<K>,
    ref: Ref<RecordEditorHandle<K>>,
) {
    // A field drawn by the consumer needs the function that draws it; rendering nothing would hide the field.
    const undrawn = draft.fields.find(
        (field) => (field.kind === "custom" || field.kind === "list") && !renderCustom,
    );
    const group = draft.fields.find((field) => field.kind === "group");
    if (group)
        throw new Error(
            `RecordEditor: field "${group.key}" is a group, which only the Svelte editor draws so far`,
        );
    if (undrawn)
        throw new Error(
            `RecordEditor: field "${undrawn.key}" is ${undrawn.kind} and no renderCustom draws it`,
        );
    if (!renderActions && (confirmLabel === undefined || cancelLabel === undefined))
        throw new Error(
            "RecordEditor: confirmLabel and cancelLabel are required without renderActions",
        );

    const uid = useId();
    const form = useRef<HTMLFormElement>(null);
    // The draft is an external store with a cached snapshot, so the form follows draft.change() from anywhere and
    // a new draft prop starts over.
    const snap = useSyncExternalStore(draft.subscribe, draft.snapshot, draft.snapshot);

    // The fields to draw: visibleWhen hides the rest, and the draft neither validates nor patches those.
    const shown = draft.fields.filter((field) => !snap.hidden.includes(field.key));

    const idOf = (key: string) => `${uid}-${key}`;
    const describedBy = (field: RecordField<K>) =>
        [
            field.hint ? `${idOf(field.key)}-hint` : "",
            snap.errors[field.key] ? `${idOf(field.key)}-error` : "",
        ]
            .filter(Boolean)
            .join(" ") || undefined;
    const listed = (field: RecordField<K>, value: string) =>
        value === "" || (field.options ?? []).some((option) => option.value === value);

    // Focus after the next commit, so a control's new error is in its description when focus reads it.
    const pendingFocus = useRef<(() => HTMLElement | null | undefined) | null>(null);
    const [focusRequest, setFocusRequest] = useState(0);
    useEffect(() => {
        const find = pendingFocus.current;
        if (find === null) return;
        pendingFocus.current = null;
        find()?.focus();
    }, [focusRequest]);
    const focusOn = (find: () => HTMLElement | null | undefined) => {
        pendingFocus.current = find;
        setFocusRequest((n) => n + 1);
    };
    const focusField = (key: K) => focusOn(() => controlOf(form.current, key, idOf(key)));
    // After errors appear: an error of the form as a whole, else the first invalid field.
    const focusErrors = (first: K | undefined) => {
        if (draft.formErrors.length > 0)
            focusOn(() => form.current?.querySelector<HTMLElement>(".record-editor-error-summary"));
        else if (first !== undefined) focusField(first);
    };
    const reject = (
        errors: Partial<Record<K, string>>,
        formErrors?: string | readonly string[],
    ) => {
        const first = draft.reject(errors, formErrors);
        focusErrors(first);
        return first;
    };
    const focusFirst = () => {
        const first = draft.fields.find(
            (field) =>
                field.kind !== "fixed" && !field.readOnly && !draft.hidden.includes(field.key),
        );
        if (first) focusField(first.key);
    };
    useImperativeHandle(ref, () => ({ focusField, focusFirst, reject }));

    // The draft whose confirmation has not settled. Only that one is busy: a new draft in its place is not held up. The ref
    // is for a second press before the next render.
    const [waiting, setWaiting] = useState<RecordDraft<K>>();
    const waitingNow = useRef<RecordDraft<K>>(undefined);
    const pending = waiting === draft;
    const working = busy || pending;
    const latest = useRef({ draft, onPendingChange });
    useEffect(() => {
        latest.current = { draft, onPendingChange };
    });
    // Braces: what the callback returns is not an effect's clean-up.
    useEffect(() => {
        latest.current.onPendingChange?.(pending);
    }, [pending]);

    // After a cancel, a reset or a new draft, text the browser could not read (half a number) goes too.
    useEffect(() => {
        clearUnread(form.current, draft, (key) => `${uid}-${key}`);
        // Only a new start: `draft` and `uid` are read as they are then.
    }, [snap.start, draft, uid]);

    // The outcome goes to the draft that was confirmed, even if another has replaced it since.
    const settle = (outcome: RecordEditorOutcome<K> | void) => {
        const refused = settleOutcome(draft, outcome);
        if (refused && latest.current.draft === draft) focusErrors(refused.first);
    };
    const wait = async (promise: Promise<RecordEditorOutcome<K> | void>) => {
        waitingNow.current = draft;
        setWaiting(draft);
        try {
            settle(await promise);
        } finally {
            if (waitingNow.current === draft) {
                waitingNow.current = undefined;
                setWaiting(undefined);
            }
        }
    };

    function confirm() {
        if (working || waitingNow.current === draft) return;
        const badInput = unreadInput(form.current, draft, idOf);
        const result = draft.confirm({ badInput });
        if (result.kind === "invalid") {
            focusErrors(result.first);
            onInvalid?.(result);
        } else {
            const outcome = onConfirm?.(result);
            // Not awaited: a rejection stays unhandled here, so it reaches the page's own error reporting.
            if (isPromise(outcome)) void wait(outcome);
            else settle(outcome);
        }
    }

    function cancel() {
        if (working || waitingNow.current === draft) return;
        draft.cancel();
        onCancel?.();
    }

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        confirm();
    }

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

    return (
        <form
            ref={form}
            className={`record-editor ${className}`}
            aria-label={label}
            aria-busy={working ? "true" : undefined}
            noValidate
            onSubmit={handleSubmit}
            {...rest}
        >
            {snap.formErrors.length > 0 ? (
                <div
                    className="record-editor-error-summary"
                    tabIndex={-1}
                >
                    {snap.formErrors.map((message, index) => (
                        <p
                            key={index}
                            className="field-error record-editor-error"
                        >
                            {message}
                        </p>
                    ))}
                </div>
            ) : null}
            <div className="record-editor-fields">
                {shown.map((field) => {
                    const id = idOf(field.key);
                    const value = snap.draft[field.key];
                    const error = snap.errors[field.key];
                    const hint = field.hint ? (
                        <p
                            className="field-description record-editor-hint"
                            id={`${id}-hint`}
                        >
                            {field.hint}
                        </p>
                    ) : null;
                    const errorText = error ? (
                        <p
                            className="field-error record-editor-error"
                            id={`${id}-error`}
                        >
                            {error}
                        </p>
                    ) : null;
                    const control = {
                        id,
                        "aria-describedby": describedBy(field),
                        "aria-invalid": error ? ("true" as const) : undefined,
                    };
                    const drawCustom = () =>
                        renderCustom?.({
                            field,
                            value,
                            change: (next: string) => draft.change(field.key, next),
                            id,
                            describedBy: describedBy(field),
                            invalid: Boolean(error),
                            error,
                            label: field.label,
                            hint: field.hint,
                            hintId: `${id}-hint`,
                            errorId: `${id}-error`,
                            errorPrefix: undefined,
                            readOnly: Boolean(field.readOnly),
                        });
                    // This person may see the value but not change it: text, with no control.
                    if (field.readOnly) {
                        const custom = field.kind === "custom" || field.kind === "list";
                        return (
                            <div
                                key={field.key}
                                className="field record-editor-field"
                                data-key={field.key}
                                data-kind={field.kind}
                                data-read-only=""
                            >
                                {custom ? (
                                    drawCustom()
                                ) : (
                                    <>
                                        <span
                                            className="field-label record-editor-label"
                                            id={`${id}-label`}
                                        >
                                            {field.label}
                                        </span>
                                        {field.kind === "set" ? (
                                            <ul
                                                className="record-editor-value"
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
                                                className="record-editor-value"
                                                id={id}
                                                aria-labelledby={`${id}-label ${id}`}
                                            >
                                                {valueText(field, value)}
                                            </span>
                                        )}
                                        {hint}
                                    </>
                                )}
                            </div>
                        );
                    }
                    if (field.kind === "set") {
                        return (
                            <fieldset
                                key={field.key}
                                className="field record-editor-field"
                                data-key={field.key}
                                data-kind={field.kind}
                                data-invalid={error ? "" : undefined}
                                aria-describedby={describedBy(field)}
                            >
                                <legend className="field-label record-editor-label">
                                    {field.label}
                                </legend>
                                {hint}
                                {errorText}
                                {(field.options ?? []).map((option, index) => (
                                    <label
                                        key={option.value}
                                        className="record-editor-option"
                                    >
                                        <input
                                            type="checkbox"
                                            id={index === 0 ? id : undefined}
                                            value={option.value}
                                            checked={itemsOf(value).includes(option.value)}
                                            disabled={option.disabled}
                                            onChange={(event) =>
                                                toggle(
                                                    field,
                                                    option.value,
                                                    event.currentTarget.checked,
                                                )
                                            }
                                        />
                                        {option.label}
                                    </label>
                                ))}
                            </fieldset>
                        );
                    }
                    return (
                        <div
                            key={field.key}
                            className="field record-editor-field"
                            data-key={field.key}
                            data-kind={field.kind}
                            data-invalid={error ? "" : undefined}
                        >
                            {field.kind === "fixed" ? (
                                <>
                                    <span
                                        className="field-label record-editor-label"
                                        id={`${id}-label`}
                                    >
                                        {field.label}
                                    </span>
                                    <span
                                        className="record-editor-fixed"
                                        id={id}
                                        aria-labelledby={`${id}-label ${id}`}
                                    >
                                        {value}
                                    </span>
                                    {hint}
                                </>
                            ) : (
                                <>
                                    {field.kind === "checkbox" ? (
                                        <label className="record-editor-option">
                                            <input
                                                type="checkbox"
                                                {...control}
                                                checked={value === "true"}
                                                onChange={(event) =>
                                                    draft.change(
                                                        field.key,
                                                        event.currentTarget.checked ? "true" : "",
                                                    )
                                                }
                                                {...field.attributes}
                                            />
                                            {field.label}
                                        </label>
                                    ) : (
                                        <label
                                            className="field-label record-editor-label"
                                            htmlFor={id}
                                        >
                                            {field.label}
                                        </label>
                                    )}
                                    {hint}
                                    {errorText}
                                    {field.kind === "checkbox" ? null : isInputKind(field.kind) ? (
                                        <input
                                            className="record-editor-input"
                                            type={field.kind}
                                            step={field.kind === "number" ? "any" : undefined}
                                            {...control}
                                            value={value}
                                            onChange={(event) =>
                                                draft.change(field.key, event.currentTarget.value)
                                            }
                                            {...field.attributes}
                                        />
                                    ) : field.kind === "paragraph" ? (
                                        <textarea
                                            className="record-editor-textarea"
                                            {...control}
                                            value={value}
                                            onChange={(event) =>
                                                draft.change(field.key, event.currentTarget.value)
                                            }
                                            {...field.attributes}
                                        />
                                    ) : field.kind === "choice" ? (
                                        <select
                                            className="record-editor-select"
                                            {...control}
                                            value={value}
                                            onChange={(event) =>
                                                draft.change(field.key, event.currentTarget.value)
                                            }
                                            {...field.attributes}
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
                                                >
                                                    {option.label}
                                                </option>
                                            ))}
                                        </select>
                                    ) : (
                                        <Fragment key={snap.start}>{drawCustom()}</Fragment>
                                    )}
                                </>
                            )}
                        </div>
                    );
                })}
                {children}
            </div>
            {renderActions ? (
                renderActions({ busy: working, confirm, cancel })
            ) : (
                <div className="record-editor-actions">
                    <button
                        className="record-editor-confirm"
                        type="submit"
                        aria-disabled={working ? "true" : undefined}
                    >
                        {confirmLabel}
                    </button>
                    <button
                        className="record-editor-cancel"
                        type="button"
                        aria-disabled={working ? "true" : undefined}
                        onClick={cancel}
                    >
                        {cancelLabel}
                    </button>
                </div>
            )}
        </form>
    );
}

/** The form body of a record editor. Generic in the record's keys; see the header comment for the props. */
export const RecordEditor = forwardRef(RecordEditorInner) as <K extends string>(
    props: RecordEditorProps<K> & { ref?: Ref<RecordEditorHandle<K>> },
) => ReactElement;

export default RecordEditor;
