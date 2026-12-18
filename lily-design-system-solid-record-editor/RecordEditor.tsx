// RecordEditor — the form body of a record editor: the fields of one record, a local draft, and a confirmation
// that returns only what changed. It never reads or writes a data source.
//
// Props:
//   draft — RecordDraft<K>, REQUIRED. From createRecordDraft(fields, values), made by the caller when the editor
//     opens. Pass a new draft to start again; a refresh of the caller's data must not make a new one.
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
//   renderCustom — (field: RecordEditorCustomField<K>) => JSX.Element. Draws `custom` and `list` fields.
//   renderActions — (actions: RecordEditorActions) => JSX.Element. Replaces the two default buttons.
//   children — content after the fields, before the actions.
//   ref — (handle: RecordEditorHandle<K>) => void. focusField(key), focusFirst(), reject(errors, formErrors?).
//   class, ...rest — onto the <form>.
//
// Keyboard: Enter in a text field confirms (native form submission); Tab moves through the fields. The form handles
// no Escape: a nested widget handles its own first, and the surrounding dialog owns closing.
//
// Accessibility: each control has a <label for>, its hint and error linked with aria-describedby, and aria-invalid
// when in error. Errors are not live regions: an invalid confirmation moves focus to the first invalid control,
// which reads its error once.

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

export interface RecordEditorProps<K extends string> {
    draft: RecordDraft<K>;
    label: string;
    confirmLabel?: string;
    cancelLabel?: string;
    busy?: boolean;
    onConfirm?: RecordEditorConfirmHandler<K>;
    onPendingChange?: (pending: boolean) => void;
    onInvalid?: (result: Extract<RecordDraftResult<K>, { kind: "invalid" }>) => void;
    onCancel?: () => void;
    renderCustom?: (field: RecordEditorCustomField<K>) => JSX.Element;
    renderActions?: (actions: RecordEditorActions) => JSX.Element;
    children?: JSX.Element;
    ref?: (handle: RecordEditorHandle<K>) => void;
    class?: string;
    [key: string]: unknown;
}

export function RecordEditor<K extends string>(props: RecordEditorProps<K>) {
    const rest = omit(
        props,
        "draft",
        "label",
        "confirmLabel",
        "cancelLabel",
        "busy",
        "onConfirm",
        "onPendingChange",
        "onInvalid",
        "onCancel",
        "renderCustom",
        "renderActions",
        "children",
        "ref",
        "class",
    );

    // A field drawn by the consumer needs the function that draws it; rendering nothing would hide the field.
    const undrawn = props.draft.fields.find(
        (field) => (field.kind === "custom" || field.kind === "list") && !props.renderCustom,
    );
    const group = props.draft.fields.find((field) => field.kind === "group");
    if (group)
        throw new Error(
            `RecordEditor: field "${group.key}" is a group, which only the Svelte and React editors draw so far`,
        );
    if (undrawn)
        throw new Error(
            `RecordEditor: field "${undrawn.key}" is ${undrawn.kind} and no renderCustom draws it`,
        );
    if (
        !props.renderActions &&
        (props.confirmLabel === undefined || props.cancelLabel === undefined)
    )
        throw new Error(
            "RecordEditor: confirmLabel and cancelLabel are required without renderActions",
        );

    // createUniqueId is stable across server and client render, so the ids survive hydration.
    const uid = `record-editor-${createUniqueId()}`;
    let form: HTMLFormElement | undefined;

    // The draft is an external store: a signal derived from the draft prop (a new draft starts over), written on
    // every change, so the form shows draft.change() from anywhere.
    const [snap, setSnap] = createSignal(() => props.draft.snapshot());
    createEffect(
        () => props.draft,
        (draft) => draft.subscribe(() => setSnap(draft.snapshot())),
    );

    // Followed through the snapshot: draft.relabel gives the same draft new fields, which are drawn again.
    const fields = createMemo(() => {
        snap();
        return props.draft.fields;
    });

    // The draft whose confirmation has not settled. Only that one is busy: a new draft in its place is not held up. A plain
    // variable beside the signal, for a second press before the next flush.
    let waitingNow: RecordDraft<K> | undefined;
    const [waiting, setWaiting] = createSignal<RecordDraft<K> | undefined>(undefined);
    const pending = () => waiting() === props.draft;
    const busy = () => (props.busy ?? false) || pending();
    createEffect(pending, (now) => {
        props.onPendingChange?.(now);
    });
    const idOf = (key: string) => `${uid}-${key}`;
    const describedBy = (field: RecordField<K>) =>
        [
            field.hint ? `${idOf(field.key)}-hint` : "",
            snap().errors[field.key] ? `${idOf(field.key)}-error` : "",
        ]
            .filter(Boolean)
            .join(" ") || undefined;
    const listed = (field: RecordField<K>, value: string) =>
        value === "" || (field.options ?? []).some((option) => option.value === value);

    // After a cancel, a reset or a new draft, text the browser could not read (half a number) goes too.
    createEffect(
        () => snap().start,
        () => clearUnread(form, props.draft, idOf),
    );

    // Apply the pending update first, so a control's new error is in its description when focus reads it.
    function focusField(key: K) {
        flush();
        controlOf(form, key, idOf(key))?.focus();
    }
    function focusFirst() {
        const first = props.draft.fields.find(
            (field) =>
                field.kind !== "fixed" &&
                !field.readOnly &&
                !props.draft.hidden.includes(field.key),
        );
        if (first) focusField(first.key);
    }
    // After errors appear: an error of the form as a whole, else the first invalid field.
    function focusErrors(first: K | undefined) {
        flush();
        if (props.draft.formErrors.length > 0)
            form?.querySelector<HTMLElement>(".record-editor-error-summary")?.focus();
        else if (first !== undefined) focusField(first);
    }
    function reject(errors: Partial<Record<K, string>>, formErrors?: string | readonly string[]) {
        const first = props.draft.reject(errors, formErrors);
        focusErrors(first);
        return first;
    }
    props.ref?.({ focusField, focusFirst, reject });

    // The outcome goes to the draft that was confirmed, even if another has replaced it since.
    function settle(confirmed: RecordDraft<K>, outcome: RecordEditorOutcome<K> | void) {
        const refused = settleOutcome(confirmed, outcome);
        if (refused && confirmed === props.draft) focusErrors(refused.first);
    }
    async function wait(
        confirmed: RecordDraft<K>,
        promise: Promise<RecordEditorOutcome<K> | void>,
    ) {
        waitingNow = confirmed;
        setWaiting(() => confirmed);
        try {
            settle(confirmed, await promise);
        } finally {
            if (waitingNow === confirmed) {
                waitingNow = undefined;
                setWaiting(undefined);
            }
        }
    }

    function confirm() {
        if (busy() || waitingNow === props.draft) return;
        const badInput = unreadInput(form, props.draft, idOf);
        const result = props.draft.confirm({ badInput });
        if (result.kind === "invalid") {
            focusErrors(result.first);
            props.onInvalid?.(result);
        } else {
            const outcome = props.onConfirm?.(result);
            // Not awaited: a rejection stays unhandled here, so it reaches the page's own error reporting.
            if (isPromise(outcome)) void wait(props.draft, outcome);
            else settle(props.draft, outcome);
        }
    }

    function cancel() {
        if (busy() || waitingNow === props.draft) return;
        props.draft.cancel();
        props.onCancel?.();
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

    const change = (key: K) => (event: Event) =>
        props.draft.change(
            key,
            (event.currentTarget as HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement)
                .value,
        );

    function renderField(field: RecordField<K>) {
        const id = idOf(field.key);
        const value = () => snap().draft[field.key];
        const error = () => snap().errors[field.key];
        const hint = field.hint ? (
            <p
                class="field-description record-editor-hint"
                id={`${id}-hint`}
            >
                {field.hint}
            </p>
        ) : null;
        const errorText = () =>
            error() ? (
                <p
                    class="field-error record-editor-error"
                    id={`${id}-error`}
                >
                    {error()}
                </p>
            ) : null;
        const drawCustom = () =>
            props.renderCustom?.({
                field,
                get value() {
                    return value();
                },
                change: (next: string) => props.draft.change(field.key, next),
                id,
                get describedBy() {
                    return describedBy(field);
                },
                get invalid() {
                    return Boolean(error());
                },
                label: field.label,
                hint: field.hint,
                hintId: `${id}-hint`,
                errorId: `${id}-error`,
                errorPrefix: undefined,
                readOnly: Boolean(field.readOnly),
                get error() {
                    return error();
                },
            });
        // This person may see the value but not change it: text, with no control.
        if (field.readOnly) {
            const custom = field.kind === "custom" || field.kind === "list";
            return (
                <div
                    class="field record-editor-field"
                    data-key={field.key}
                    data-kind={field.kind}
                    data-read-only=""
                >
                    {custom ? (
                        drawCustom()
                    ) : (
                        <>
                            <span
                                class="field-label record-editor-label"
                                id={`${id}-label`}
                            >
                                {field.label}
                            </span>
                            {field.kind === "set" ? (
                                <ul
                                    class="record-editor-value"
                                    id={id}
                                    aria-labelledby={`${id}-label`}
                                >
                                    {chosenOptions(field, value()).map((option) => (
                                        <li lang={option.lang}>{option.label}</li>
                                    ))}
                                </ul>
                            ) : (
                                <span
                                    class="record-editor-value"
                                    id={id}
                                    aria-labelledby={`${id}-label ${id}`}
                                >
                                    {valueText(field, value())}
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
                    class="field record-editor-field"
                    data-key={field.key}
                    data-kind={field.kind}
                    data-invalid={error() ? "" : undefined}
                    aria-describedby={describedBy(field)}
                >
                    <legend class="field-label record-editor-label">{field.label}</legend>
                    {hint}
                    {errorText()}
                    {(field.options ?? []).map((option, index) => (
                        <label class="record-editor-option">
                            <input
                                type="checkbox"
                                id={index === 0 ? id : undefined}
                                value={option.value}
                                checked={itemsOf(value()).includes(option.value)}
                                defaultChecked={itemsOf(value()).includes(option.value)}
                                disabled={option.disabled}
                                onChange={(event) =>
                                    toggle(field, option.value, event.currentTarget.checked)
                                }
                            />
                            {option.label}
                        </label>
                    ))}
                </fieldset>
            );
        }
        if (field.kind === "fixed") {
            return (
                <div
                    class="field record-editor-field"
                    data-key={field.key}
                    data-kind={field.kind}
                >
                    <span
                        class="field-label record-editor-label"
                        id={`${id}-label`}
                    >
                        {field.label}
                    </span>
                    <span
                        class="record-editor-fixed"
                        id={id}
                        aria-labelledby={`${id}-label ${id}`}
                    >
                        {value()}
                    </span>
                    {hint}
                </div>
            );
        }
        // Written only when it differs: half a number or date reads as blank, and writing that blank would wipe it.
        let input: HTMLInputElement | undefined;
        const initial = untrack(value);
        createEffect(value, (now) => {
            if (input && input.value !== now) input.value = now;
        });
        const control = () => ({
            id,
            "aria-describedby": describedBy(field),
            "aria-invalid": error() ? ("true" as const) : undefined,
        });
        return (
            <div
                class="field record-editor-field"
                data-key={field.key}
                data-kind={field.kind}
                data-invalid={error() ? "" : undefined}
            >
                {field.kind === "checkbox" ? (
                    <label class="record-editor-option">
                        <input
                            type="checkbox"
                            {...control()}
                            checked={value() === "true"}
                            onChange={(event) =>
                                props.draft.change(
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
                        class="field-label record-editor-label"
                        for={id}
                    >
                        {field.label}
                    </label>
                )}
                {hint}
                {errorText()}
                {field.kind === "checkbox" ? null : isInputKind(field.kind) ? (
                    <input
                        class="record-editor-input"
                        type={field.kind}
                        step={field.kind === "number" ? "any" : undefined}
                        {...control()}
                        ref={(element) => {
                            input = element;
                        }}
                        defaultValue={initial}
                        onInput={change(field.key)}
                        {...field.attributes}
                    />
                ) : field.kind === "paragraph" ? (
                    <textarea
                        class="record-editor-textarea"
                        {...control()}
                        value={value()}
                        defaultValue={value()}
                        onInput={change(field.key)}
                        {...field.attributes}
                    />
                ) : field.kind === "choice" ? (
                    <select
                        class="record-editor-select"
                        {...control()}
                        value={value()}
                        onChange={change(field.key)}
                        {...field.attributes}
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
                            >
                                {option.label}
                            </option>
                        ))}
                    </select>
                ) : (
                    <Show
                        keyed
                        when={snap().start}
                    >
                        {(_start) => drawCustom()}
                    </Show>
                )}
            </div>
        );
    }

    return (
        <form
            ref={(element) => (form = element)}
            class={`record-editor ${props.class ?? ""}`}
            aria-label={props.label}
            aria-busy={busy() ? "true" : undefined}
            novalidate
            onSubmit={(event) => {
                event.preventDefault();
                confirm();
            }}
            {...rest}
        >
            <Show when={snap().formErrors.length > 0}>
                <div
                    class="record-editor-error-summary"
                    tabindex="-1"
                >
                    {snap().formErrors.map((message) => (
                        <p class="field-error record-editor-error">{message}</p>
                    ))}
                </div>
            </Show>
            <div class="record-editor-fields">
                {/* visibleWhen hides a field: the draft neither validates nor patches it, so it must not be drawn. */}
                <For each={fields()}>
                    {(field) => (
                        <Show when={!snap().hidden.includes(field.key)}>{renderField(field)}</Show>
                    )}
                </For>
                {props.children}
            </div>
            {props.renderActions ? (
                props.renderActions({
                    get busy() {
                        return busy();
                    },
                    confirm,
                    cancel,
                })
            ) : (
                <div class="record-editor-actions">
                    <button
                        class="record-editor-confirm"
                        type="submit"
                        aria-disabled={busy() ? "true" : undefined}
                    >
                        {props.confirmLabel}
                    </button>
                    <button
                        class="record-editor-cancel"
                        type="button"
                        aria-disabled={busy() ? "true" : undefined}
                        onClick={cancel}
                    >
                        {props.cancelLabel}
                    </button>
                </div>
            )}
        </form>
    );
}

export default RecordEditor;
