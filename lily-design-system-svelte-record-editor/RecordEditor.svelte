<script
    lang="ts"
    generics="K extends string"
>
    // RecordEditor — the form body of a record editor: the fields of one record, a local draft, and a confirmation
    // that returns only what changed. It never reads or writes a data source.
    //
    // Props:
    //   draft — RecordDraft<K>, REQUIRED. From createRecordDraft(fields, values), made by the caller when the editor
    //     opens. Pass a new draft to start again; a refresh of the caller's data must not make a new one.
    //   label — string, REQUIRED. Accessible name of the <form>.
    //   confirmLabel, cancelLabel — string. The two buttons' text; REQUIRED unless `actions` is given.
    //   busy — boolean, default false. While true the form ignores confirm and cancel, keeps focus where it is (the
    //     buttons are aria-disabled, not disabled), and sets aria-busy.
    //   pending — boolean, bindable, read it only: true while a promise onconfirm returned has not settled, when the editor
    //     is busy by itself. Give it to the dialog around the editor as its `busy`.
    //   onconfirm — (result: { kind: "done"; patch; base; intent? }) => void. After a valid confirmation. An
    //     unchanged edit has an empty patch: stage nothing. `intent` is what the actions snippet passed to
    //     confirm(intent) for a secondary action; Enter and the default button confirm with none. It may return, or
    //     promise, what became of it: { saved?, errors?, formErrors? }. `saved` goes to draft.accept; the errors are shown
    //     and focused, as by reject(). Nothing returned, nothing assumed. A rejected promise is not caught or tried again.
    //   oninvalid — (result: { kind: "invalid"; first; errors; intent? }) => void. After an invalid one; focus is
    //     already on the first invalid control.
    //   oncancel — () => void. After Cancel; the draft is back to its opening values.
    //   custom — Snippet<[RecordEditorCustomField<K>]>. Renders `custom` and `list` fields (tags, an outline). An
    //     `ownLabel` field's snippet also draws its label, hint and error, with the ids it is given.
    //   adjacent — Snippet<[RecordEditorCustomField<K>]>. Drawn after each field's control (a Today button beside a
    //     date, a swatch beside a choice); return nothing for fields that need none.
    //   errorPrefix — string. Put before each error in its own span, `record-editor-error-prefix`, which the
    //     consumer's CSS can hide visually ("Error:", "Gwall:"); the error keeps its link to the control.
    //   actions — Snippet<[RecordEditorActions]>. Replaces the two default buttons. Pinned outside the fields.
    //   sections — RecordEditorSection<K>[]: { key, legend, fields, collapsible?, open? }. Groups the fields: a <fieldset>
    //     with a <legend>, or a <details> (closed unless `open`) when collapsible. Together they hold every field once, in
    //     the draft's order, or it throws. A closed section keeps its drafts and errors; an invalid confirmation opens every
    //     section with an error, and focusField opens the one it needs. A section with no visible field is not drawn.
    //   children — Snippet. Content after the fields, inside `record-editor-fields`.
    //   readOnly — boolean, default false. Every field shows its label and value as selectable text
    //     (`record-editor-value`, named by its label; a set's chosen options as a list; a choice by its option's
    //     label), with no controls, errors, counts or actions, and `data-read-only` on the form. `custom` and `list`
    //     fields are drawn by `custom`, told `readOnly`. The labels are no longer required (tasks.md P86-T6).
    //
    // The fields (and children) are in `<div class="record-editor-fields">`, the actions after it, so the consumer's
    // CSS can scroll the fields under a pinned footer inside the form.
    //
    // Methods: focusField(key), focusFirst(), reject(errors) (shows a refused write's errors from draft.reject and
    // focuses the first, in field order).
    //   class, ...restProps — onto the <form>.
    //
    // Keyboard: Enter in a text field confirms (native form submission); Tab moves through the fields. The form
    // handles no Escape: a nested widget handles its own first, and the surrounding dialog owns closing.
    //
    // Accessibility: each control has a <label for>, its hint and error linked with aria-describedby, and
    // aria-invalid when in error. Errors are not live regions: an invalid confirmation moves focus to the first
    // invalid control, which reads its error once.

    import { tick, type Snippet } from "svelte";
    import type { ClassValue, SvelteHTMLElements } from "svelte/elements";
    import type {
        RecordDraft,
        RecordDraftSnapshot,
        RecordEditorActions,
        RecordEditorCustomField,
        RecordEditorConfirmHandler,
        RecordEditorOutcome,
        RecordEditorInvalid,
        RecordEditorErrorSummary,
        RecordEditorCounter,
    } from "./record-draft.js";
    import RecordEditorFields from "./RecordEditorFields.svelte";
    import type { RecordEditorSection } from "./sections.js";

    let {
        draft,
        label,
        confirmLabel = undefined,
        cancelLabel = undefined,
        busy = false,
        pending = $bindable(false),
        onconfirm = undefined,
        oninvalid = undefined,
        oncancel = undefined,
        custom = undefined,
        adjacent = undefined,
        errorPrefix = undefined,
        actions = undefined,
        errorSummary = undefined,
        counter = undefined,
        readOnly = false,
        sections = undefined,
        children = undefined,
        class: className = "",
        ...restProps
    }: {
        draft: RecordDraft<K>;
        label: string;
        confirmLabel?: string;
        cancelLabel?: string;
        busy?: boolean;
        /** True while a promise `onconfirm` returned has not settled. Bindable; read it only (tasks.md P86-T6). */
        pending?: boolean;
        onconfirm?: RecordEditorConfirmHandler<K>;
        oninvalid?: (result: RecordEditorInvalid<K>) => void;
        oncancel?: () => void;
        custom?: Snippet<[RecordEditorCustomField<K>]>;
        adjacent?: Snippet<[RecordEditorCustomField<K>]>;
        errorPrefix?: string;
        actions?: Snippet<[RecordEditorActions]>;
        /**
         * The consumer's error summary, shown at the top of the form while there are errors, with each error's label,
         * message and field id for its link. With it, an invalid confirmation and reject() focus the summary, not the
         * first field (the GOV.UK and NHS pattern; tasks.md P86-T6).
         */
        errorSummary?: Snippet<[RecordEditorErrorSummary<K>]>;
        /**
         * Draws the character count of each field with `characterCount` (a `CharacterCounter` given `count` and `max`),
         * below the control in `record-editor-counter`, which the control's aria-describedby names. Required when a
         * field has `characterCount`.
         */
        counter?: Snippet<[RecordEditorCounter<K>]>;
        /** Show the values as text, with no controls or actions (tasks.md P86-T6). */
        readOnly?: boolean;
        /** Groups the fields under legends, some of them collapsible; every field once, in order (tasks.md P86-T6). */
        sections?: readonly RecordEditorSection<K>[];
        children?: Snippet;
        class?: ClassValue;
    } & Omit<
        SvelteHTMLElements["form"],
        | "draft"
        | "label"
        | "confirmLabel"
        | "cancelLabel"
        | "busy"
        | "pending"
        | "onconfirm"
        | "oninvalid"
        | "oncancel"
        | "custom"
        | "adjacent"
        | "errorPrefix"
        | "actions"
        | "errorSummary"
        | "counter"
        | "readOnly"
        | "sections"
        | "children"
        | "class"
    > = $props();

    const uid = $props.id();

    $effect.pre(() => {
        if (!readOnly && !actions && (confirmLabel === undefined || cancelLabel === undefined))
            throw new Error(
                "RecordEditor: confirmLabel and cancelLabel are required without an actions snippet",
            );
    });
    let fields: ReturnType<typeof RecordEditorFields<K>> | undefined = $state();
    // The error summary follows the draft, an external store: count its changes, and read its snapshot through that count.
    let version = $state(0);
    $effect(() =>
        draft.subscribe(() => {
            version += 1;
        }),
    );
    const snap: RecordDraftSnapshot<K> = $derived.by(() => {
        void version;
        return draft.snapshot();
    });

    const idOf = (key: string) => `${uid}-${key}`;
    // The errors for the summary, in field order.
    const summaryItems = $derived(
        draft.fields
            .filter((field) => snap.errors[field.key])
            .map((field) => ({
                key: field.key,
                label: field.label,
                message: snap.errors[field.key] as string,
                id: fieldId(field.key),
            })),
    );
    let summary: HTMLElement | undefined = $state();

    /** Moves focus to a field's control (the first of several), opening its section if it is closed. */
    export async function focusField(key: K) {
        await fields?.focusField(key);
    }

    /** The DOM id of a field's control (the first of several), for a link from an error summary. */
    export function fieldId(key: K): string {
        return fields?.fieldId(key) ?? idOf(key);
    }

    // After errors appear: the summary when there is one (the consumer's, or an error of the form as a whole), else the
    // first invalid field.
    async function focusErrors(first: K | undefined) {
        await tick();
        fields?.openErrors();
        if (summary) summary.focus();
        else if (first !== undefined) await fields?.focusField(first);
    }

    /** Moves focus to the first shown field that can be edited, as after "Add and start another". */
    export function focusFirst() {
        fields?.focusFirst();
    }

    /** Shows a refused write's errors (draft.reject) and focuses the first; returns its key. */
    export function reject(
        errors: Partial<Record<K, string>>,
        formErrors?: string | readonly string[],
    ): K | undefined {
        const first = draft.reject(errors, formErrors);
        if (first !== undefined || draft.formErrors.length > 0) void focusErrors(first);
        return first;
    }

    // The draft whose confirmation has not settled. Only that one is busy: a new draft in its place is not held up.
    let waiting: RecordDraft<K> | undefined = $state.raw();
    const working = $derived(busy || waiting === draft);
    $effect.pre(() => {
        pending = waiting === draft;
    });

    // What became of a confirmation goes to the draft that was confirmed, even if another has replaced it since.
    function settle(confirmed: RecordDraft<K>, outcome: RecordEditorOutcome<K> | void) {
        // A handler written as an expression returns whatever that gives: only an outcome counts.
        if (typeof outcome !== "object" || outcome === null) return;
        const { saved, errors, formErrors } = outcome;
        if (saved) confirmed.accept(saved);
        if (!errors && formErrors === undefined) return;
        if (confirmed === draft) reject(errors ?? {}, formErrors);
        else confirmed.reject(errors ?? {}, formErrors);
    }

    // By its `then`, so a promise from another realm or library counts.
    const isPromise = (value: unknown): value is Promise<RecordEditorOutcome<K> | void> =>
        typeof (value as Promise<unknown> | undefined)?.then === "function";

    async function wait(promise: Promise<RecordEditorOutcome<K> | void>) {
        const confirmed = draft;
        waiting = confirmed;
        try {
            settle(confirmed, await promise);
        } finally {
            if (waiting === confirmed) waiting = undefined;
        }
    }

    function confirm(intent?: string) {
        if (working || readOnly) return;
        // Passed straight to onclick, confirm receives the click event: that is no intent.
        if (typeof intent !== "string") intent = undefined;
        const result = draft.confirm({ badInput: fields?.badInput() });
        if (result.kind === "invalid") {
            void focusErrors(result.first);
            const fieldIds = Object.fromEntries(
                Object.keys(result.errors).map((key) => [key, fieldId(key as K)]),
            ) as Partial<Record<K, string>>;
            oninvalid?.({ ...result, fieldIds, ...(intent === undefined ? {} : { intent }) });
        } else {
            const outcome = onconfirm?.(intent === undefined ? result : { ...result, intent });
            // Not awaited: a rejection stays unhandled here, so it reaches the page's own error reporting.
            if (isPromise(outcome)) void wait(outcome);
            else settle(draft, outcome);
        }
    }

    function cancel() {
        if (working) return;
        draft.cancel();
        oncancel?.();
    }

    // Enter and the default button are the primary action: no intent. A secondary action calls confirm(intent).
    function onsubmit(event: SubmitEvent) {
        event.preventDefault();
        confirm();
    }
</script>

<!-- RecordEditor.svelte -->
<form
    class={["record-editor", className]}
    aria-label={label}
    aria-busy={working ? "true" : undefined}
    data-read-only={readOnly ? "" : undefined}
    novalidate
    {onsubmit}
    {...restProps}
>
    {#if !readOnly && (snap.formErrors.length > 0 || (errorSummary && summaryItems.length > 0))}
        <div
            class="record-editor-error-summary"
            tabindex="-1"
            bind:this={summary}
        >
            {#if errorSummary}
                {@render errorSummary({ errors: summaryItems, formErrors: snap.formErrors })}
            {:else}
                {#each snap.formErrors as message, index (index)}
                    <p class="field-error record-editor-error">
                        {#if errorPrefix}<span class="field-error-prefix record-editor-error-prefix"
                                >{errorPrefix}</span
                            >{" "}{/if}{message}
                    </p>
                {/each}
            {/if}
        </div>
    {/if}
    <RecordEditorFields
        bind:this={fields}
        idPrefix={uid}
        {draft}
        {custom}
        {adjacent}
        {errorPrefix}
        {counter}
        {readOnly}
        {sections}
        {children}
    />
    {#if readOnly}
        <!-- A read-only editor has no actions: the surrounding dialog's close button closes it. -->
    {:else if actions}
        {@render actions({ busy: working, confirm, cancel })}
    {:else}
        <div class="record-editor-actions">
            <button
                class="record-editor-confirm"
                type="submit"
                aria-disabled={working ? "true" : undefined}>{confirmLabel}</button
            >
            <button
                class="record-editor-cancel"
                type="button"
                aria-disabled={working ? "true" : undefined}
                onclick={cancel}>{cancelLabel}</button
            >
        </div>
    {/if}
</form>
