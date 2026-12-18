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
//   renderAdjacent, errorPrefix, requiredText, optionalText, renderCounter, readOnly, sections — as RecordEditorFields, which draws the fields. A
//     read-only editor has no actions, and needs no confirmLabel or cancelLabel.
//   renderActions — (actions: RecordEditorActions) => ReactNode. Replaces the two default buttons. confirm(intent) names a
//     secondary action; the result has the intent.
//   renderErrorSummary — (summary: RecordEditorErrorSummary<K>) => ReactNode. Your error summary, at the top of the form
//     while there are errors. With it, an invalid confirmation and reject() focus the summary, not the first field.
//   children — content after the fields, before the actions.
//   className, ...rest — onto the <form>.
//   ref — RecordEditorHandle: focusField(key), focusFirst(), fieldId(key), reject(errors, formErrors?).
//
// Keyboard: Enter in a text field confirms (native form submission); Tab moves through the fields. The form handles
// no Escape: a nested widget handles its own first, and the surrounding dialog owns closing.
//
// Accessibility: each control has a <label htmlFor>, its hint and error linked with aria-describedby, and
// aria-invalid when in error. Errors are not live regions: an invalid confirmation moves focus to the first invalid
// control, which reads its error once.

import {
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

export type RecordEditorProps<K extends string> = Omit<
    FormHTMLAttributes<HTMLFormElement>,
    "onSubmit" | "children"
> &
    Pick<
        RecordEditorFieldsProps<K>,
        | "draft"
        | "renderCustom"
        | "renderAdjacent"
        | "errorPrefix"
        | "requiredText"
        | "optionalText"
        | "renderCounter"
        | "readOnly"
        | "sections"
        | "children"
    > & {
        label: string;
        confirmLabel?: string;
        cancelLabel?: string;
        busy?: boolean;
        onConfirm?: RecordEditorConfirmHandler<K>;
        onPendingChange?: (pending: boolean) => void;
        onInvalid?: (result: RecordEditorInvalid<K>) => void;
        onCancel?: () => void;
        renderActions?: (actions: RecordEditorActions) => ReactNode;
        renderErrorSummary?: (summary: RecordEditorErrorSummary<K>) => ReactNode;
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
        renderAdjacent,
        errorPrefix,
        requiredText,
        optionalText,
        renderCounter,
        readOnly = false,
        sections,
        renderActions,
        renderErrorSummary,
        children,
        className = "",
        ...rest
    }: RecordEditorProps<K>,
    ref: Ref<RecordEditorHandle<K>>,
) {
    if (!readOnly && !renderActions && (confirmLabel === undefined || cancelLabel === undefined))
        throw new Error(
            "RecordEditor: confirmLabel and cancelLabel are required without renderActions",
        );

    const uid = useId();
    const fields = useRef<RecordEditorFieldsHandle<K>>(null);
    const summary = useRef<HTMLDivElement>(null);
    // The draft is an external store with a cached snapshot, so the form follows draft.change() from anywhere and
    // a new draft prop starts over.
    const snap = useSyncExternalStore(draft.subscribe, draft.snapshot, draft.snapshot);

    const fieldId = (key: K) => fields.current?.fieldId(key) ?? `${uid}-${key}`;
    // The errors for the summary, in field order.
    const errors = draft.fields.flatMap((field) => {
        const message = snap.errors[field.key];
        if (!message) return [];
        return [{ key: field.key, label: field.label, message, id: fieldId(field.key) }];
    });

    // After errors appear and are drawn: the summary when there is one (the consumer's, or an error of the form as a
    // whole), else the first invalid field.
    const refused = useRef<{ first: K | undefined } | null>(null);
    const [focusRequest, setFocusRequest] = useState(0);
    useEffect(() => {
        const found = refused.current;
        if (found === null) return;
        refused.current = null;
        fields.current?.openErrors();
        if (summary.current) summary.current.focus();
        else if (found.first !== undefined) fields.current?.focusField(found.first);
    }, [focusRequest]);
    const focusErrors = (first: K | undefined) => {
        refused.current = { first };
        setFocusRequest((n) => n + 1);
    };
    const reject = (
        errors: Partial<Record<K, string>>,
        formErrors?: string | readonly string[],
    ) => {
        const first = draft.reject(errors, formErrors);
        if (first !== undefined || draft.formErrors.length > 0) focusErrors(first);
        return first;
    };
    useImperativeHandle(ref, () => ({
        focusField: (key) => fields.current?.focusField(key),
        focusFirst: () => fields.current?.focusFirst(),
        fieldId,
        reject,
    }));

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

    // The outcome goes to the draft that was confirmed, even if another has replaced it since.
    const settle = (outcome: RecordEditorOutcome<K> | void) => {
        const refusal = settleOutcome(draft, outcome);
        if (refusal && latest.current.draft === draft) focusErrors(refusal.first);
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

    function confirm(given?: string) {
        if (working || readOnly || waitingNow.current === draft) return;
        // Passed straight to onClick, confirm receives the click event: that is no intent.
        const intent = typeof given === "string" ? { intent: given } : {};
        const result = draft.confirm({ badInput: fields.current?.badInput() });
        if (result.kind === "invalid") {
            focusErrors(result.first);
            const fieldIds = Object.fromEntries(
                Object.keys(result.errors).map((key) => [key, fieldId(key as K)]),
            ) as Partial<Record<K, string>>;
            onInvalid?.({ ...result, fieldIds, ...intent });
        } else {
            const outcome = onConfirm?.({ ...result, ...intent });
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

    return (
        <form
            className={`record-editor ${className}`}
            aria-label={label}
            aria-busy={working ? "true" : undefined}
            data-read-only={readOnly ? "" : undefined}
            noValidate
            onSubmit={handleSubmit}
            {...rest}
        >
            {!readOnly &&
            (snap.formErrors.length > 0 || (renderErrorSummary && errors.length > 0)) ? (
                <div
                    ref={summary}
                    className="record-editor-error-summary"
                    tabIndex={-1}
                >
                    {renderErrorSummary
                        ? renderErrorSummary({ errors, formErrors: snap.formErrors })
                        : snap.formErrors.map((message, index) => (
                              <p
                                  key={index}
                                  className="field-error record-editor-error"
                              >
                                  <ErrorWords prefix={errorPrefix}>{message}</ErrorWords>
                              </p>
                          ))}
                </div>
            ) : null}
            <RecordEditorFields
                ref={fields}
                idPrefix={uid}
                draft={draft}
                renderCustom={renderCustom}
                renderAdjacent={renderAdjacent}
                errorPrefix={errorPrefix}
                requiredText={requiredText}
                optionalText={optionalText}
                renderCounter={renderCounter}
                readOnly={readOnly}
                sections={sections}
            >
                {children}
            </RecordEditorFields>
            {/* A read-only editor has no actions: the surrounding dialog's close button closes it. */}
            {readOnly ? null : renderActions ? (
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
