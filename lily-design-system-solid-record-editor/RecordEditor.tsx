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
//   renderAdjacent, errorPrefix, requiredText, optionalText, renderCounter, readOnly, sections — as RecordEditorFields, which draws the fields. A
//     read-only editor has no actions, and needs no confirmLabel or cancelLabel.
//   renderActions — (actions: RecordEditorActions) => JSX.Element. Replaces the two default buttons. confirm(intent) names a
//     secondary action; the result has the intent.
//   renderErrorSummary — (summary: RecordEditorErrorSummary<K>) => JSX.Element. Your error summary, at the top of the form
//     while there are errors. With it, an invalid confirmation and reject() focus the summary, not the first field.
//   children — content after the fields, before the actions.
//   ref — (handle: RecordEditorHandle<K>) => void. focusField(key), focusFirst(), fieldId(key),
//     reject(errors, formErrors?).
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
    omit,
    Show,
} from "solid-js";
import {
    isPromise,
    settleOutcome,
    type RecordDraft,
    type RecordEditorActions,
    type RecordEditorConfirmHandler,
    type RecordEditorErrorSummary,
    type RecordEditorInvalid,
    type RecordEditorOutcome,
} from "./record-draft";
import {
    ErrorWords,
    RecordEditorFields,
    type RecordEditorFieldsHandle,
    type RecordEditorFieldsProps,
} from "./RecordEditorFields";

export interface RecordEditorHandle<K extends string = string> {
    /** Moves focus to a field's control (the first of several). */
    focusField(key: K): void;
    /** Moves focus to the first field that is not fixed, as after "Add and start another". */
    focusFirst(): void;
    /** The DOM id of a field's control (the first of several), for a link from an error summary. */
    fieldId(key: K): string;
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
    onInvalid?: (result: RecordEditorInvalid<K>) => void;
    onCancel?: () => void;
    renderCustom?: RecordEditorFieldsProps<K>["renderCustom"];
    renderAdjacent?: RecordEditorFieldsProps<K>["renderAdjacent"];
    errorPrefix?: string;
    requiredText?: string;
    optionalText?: string;
    renderCounter?: RecordEditorFieldsProps<K>["renderCounter"];
    readOnly?: boolean;
    sections?: RecordEditorFieldsProps<K>["sections"];
    renderErrorSummary?: (summary: RecordEditorErrorSummary<K>) => JSX.Element;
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
        "renderAdjacent",
        "errorPrefix",
        "requiredText",
        "optionalText",
        "renderCounter",
        "readOnly",
        "sections",
        "renderErrorSummary",
        "renderActions",
        "children",
        "ref",
        "class",
    );

    if (
        !props.readOnly &&
        !props.renderActions &&
        (props.confirmLabel === undefined || props.cancelLabel === undefined)
    )
        throw new Error(
            "RecordEditor: confirmLabel and cancelLabel are required without renderActions",
        );

    // createUniqueId is stable across server and client render, so the ids survive hydration.
    const uid = `record-editor-${createUniqueId()}`;
    let form: HTMLFormElement | undefined;
    let fields: RecordEditorFieldsHandle<K> | undefined;

    // The draft is an external store: a signal derived from the draft prop (a new draft starts over), written on
    // every change, so the form shows draft.change() from anywhere.
    const [snap, setSnap] = createSignal(() => props.draft.snapshot());
    createEffect(
        () => props.draft,
        (draft) => draft.subscribe(() => setSnap(draft.snapshot())),
    );

    // The draft whose confirmation has not settled. Only that one is busy: a new draft in its place is not held up. A plain
    // variable beside the signal, for a second press before the next flush.
    let waitingNow: RecordDraft<K> | undefined;
    const [waiting, setWaiting] = createSignal<RecordDraft<K> | undefined>(undefined);
    const pending = () => waiting() === props.draft;
    const busy = () => (props.busy ?? false) || pending();
    createEffect(pending, (now) => {
        props.onPendingChange?.(now);
    });
    const fieldId = (key: K) => fields?.fieldId(key) ?? `${uid}-${key}`;
    // The errors for the summary, in field order.
    const errors = createMemo(() => {
        const found = snap().errors;
        return props.draft.fields.flatMap((field) => {
            const message = found[field.key];
            if (!message) return [];
            return [{ key: field.key, label: field.label, message, id: fieldId(field.key) }];
        });
    });

    // After errors appear and are drawn: the summary when there is one (the consumer's, or an error of the form as a
    // whole), else the first invalid field.
    function focusErrors(first: K | undefined) {
        flush();
        fields?.openErrors();
        const summary = form?.querySelector<HTMLElement>(".record-editor-error-summary");
        if (summary) summary.focus();
        else if (first !== undefined) fields?.focusField(first);
    }
    function reject(errors: Partial<Record<K, string>>, formErrors?: string | readonly string[]) {
        const first = props.draft.reject(errors, formErrors);
        if (first !== undefined || props.draft.formErrors.length > 0) focusErrors(first);
        return first;
    }
    props.ref?.({
        focusField: (key) => fields?.focusField(key),
        focusFirst: () => fields?.focusFirst(),
        fieldId,
        reject,
    });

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

    function confirm(given?: string) {
        if (props.readOnly || busy() || waitingNow === props.draft) return;
        // Passed straight to onClick, confirm receives the click event: that is no intent.
        const intent = typeof given === "string" ? { intent: given } : {};
        const result = props.draft.confirm({ badInput: fields?.badInput() });
        if (result.kind === "invalid") {
            focusErrors(result.first);
            const fieldIds = Object.fromEntries(
                Object.keys(result.errors).map((key) => [key, fieldId(key as K)]),
            ) as Partial<Record<K, string>>;
            props.onInvalid?.({ ...result, fieldIds, ...intent });
        } else {
            const outcome = props.onConfirm?.({ ...result, ...intent });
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

    return (
        <form
            ref={(element) => (form = element)}
            class={`record-editor ${props.class ?? ""}`}
            aria-label={props.label}
            aria-busy={busy() ? "true" : undefined}
            data-read-only={props.readOnly ? "" : undefined}
            novalidate
            onSubmit={(event) => {
                event.preventDefault();
                confirm();
            }}
            {...rest}
        >
            <Show
                when={
                    !props.readOnly &&
                    (snap().formErrors.length > 0 ||
                        (props.renderErrorSummary && errors().length > 0))
                }
            >
                <div
                    class="record-editor-error-summary"
                    tabindex="-1"
                >
                    {props.renderErrorSummary
                        ? props.renderErrorSummary({
                              get errors() {
                                  return errors();
                              },
                              get formErrors() {
                                  return snap().formErrors;
                              },
                          })
                        : snap().formErrors.map((message) => (
                              <p class="field-error record-editor-error">
                                  <ErrorWords prefix={props.errorPrefix}>{message}</ErrorWords>
                              </p>
                          ))}
                </div>
            </Show>
            <RecordEditorFields
                ref={(handle: RecordEditorFieldsHandle<K>) => {
                    fields = handle;
                }}
                idPrefix={uid}
                draft={props.draft}
                renderCustom={props.renderCustom}
                renderAdjacent={props.renderAdjacent}
                errorPrefix={props.errorPrefix}
                requiredText={props.requiredText}
                optionalText={props.optionalText}
                renderCounter={props.renderCounter}
                readOnly={props.readOnly}
                sections={props.sections}
            >
                {props.children}
            </RecordEditorFields>
            {/* A read-only editor has no actions: the surrounding dialog's close button closes it. */}
            {props.readOnly ? null : props.renderActions ? (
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
