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
    //   onconfirm — (result: { kind: "done"; patch; base; intent? }) => void. After a valid confirmation. An
    //     unchanged edit has an empty patch: stage nothing. `intent` is what the actions snippet passed to
    //     confirm(intent) for a secondary action; Enter and the default button confirm with none.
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
    import {
        itemsOf,
        chosenOptions,
        valueOf,
        valueText,
        resolveAttributes,
        type RecordDraft,
        type RecordDraftSnapshot,
        type RecordEditorActions,
        type RecordEditorCustomField,
        type RecordEditorDone,
        type RecordEditorInvalid,
        type RecordEditorErrorSummary,
        type RecordEditorCounter,
        type RecordField,
    } from "./record-draft.js";
    import { measureText } from "./text-length.js";
    import { checkSections, type RecordEditorSection } from "./sections.js";

    let {
        draft,
        label,
        confirmLabel = undefined,
        cancelLabel = undefined,
        busy = false,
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
        onconfirm?: (result: RecordEditorDone<K>) => void;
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

    // A field drawn by the consumer needs the snippet that draws it; rendering nothing would hide the field.
    $effect.pre(() => {
        if (sections) checkSections(draft.fields, sections);
        const undrawn = draft.fields.find(
            (field) => (field.kind === "custom" || field.kind === "list") && !custom,
        );
        if (undrawn)
            throw new Error(
                `RecordEditor: field "${undrawn.key}" is ${undrawn.kind} and no custom snippet draws it`,
            );
        const uncounted = readOnly
            ? undefined
            : draft.fields.find((field) => field.characterCount && !field.readOnly && !counter);
        if (uncounted)
            throw new Error(
                `RecordEditor: field "${uncounted.key}" has characterCount and no counter snippet draws it`,
            );
        if (!readOnly && !actions && (confirmLabel === undefined || cancelLabel === undefined))
            throw new Error(
                "RecordEditor: confirmLabel and cancelLabel are required without an actions snippet",
            );
    });
    let form: HTMLFormElement | undefined = $state();
    // The draft is an external store: count its changes, and read its snapshot through that count, so the form
    // follows draft.change() from anywhere and a new draft prop starts over.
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

    // The fields to draw: visibleWhen hides the rest, and the draft neither validates nor patches those.
    const shown = $derived(draft.fields.filter((field) => !snap.hidden.includes(field.key)));

    const idOf = (key: string) => `${uid}-${key}`;
    // The errors for the summary, in field order.
    const summaryItems = $derived(
        draft.fields
            .filter((field) => snap.errors[field.key])
            .map((field) => ({
                key: field.key,
                label: field.label,
                message: snap.errors[field.key] as string,
                id: idOf(field.key),
            })),
    );
    let summary: HTMLElement | undefined = $state();
    const describedBy = (field: RecordField<K>) =>
        [
            field.hint ? `${idOf(field.key)}-hint` : "",
            field.characterCount ? `${idOf(field.key)}-counter` : "",
            snap.errors[field.key] ? `${idOf(field.key)}-error` : "",
        ]
            .filter(Boolean)
            .join(" ") || undefined;
    // A field's count against its max: with a max, measureText always gives max and remaining.
    const counted = (
        key: K,
        id: string,
        value: string,
        max: number,
        options: Omit<NonNullable<RecordField<K>["characterCount"]>, "max">,
    ): RecordEditorCounter<K> =>
        ({ key, id, ...measureText(value, max, options) }) as RecordEditorCounter<K>;
    const listed = (field: RecordField<K>, value: string) =>
        value === "" || (field.options ?? []).some((option) => option.value === value);
    const customField = (field: RecordField<K>): RecordEditorCustomField<K> => ({
        field,
        value: snap.draft[field.key],
        change: (next: string) => draft.change(field.key, next),
        id: idOf(field.key),
        describedBy: describedBy(field),
        invalid: Boolean(snap.errors[field.key]),
        error: snap.errors[field.key],
        label: field.label,
        hint: field.hint,
        hintId: `${idOf(field.key)}-hint`,
        errorId: `${idOf(field.key)}-error`,
        errorPrefix,
        readOnly: readOnly || Boolean(field.readOnly),
    });

    // An attribute given as a function is read again when its control takes focus: a date's `max` left open over
    // midnight becomes the new today before the person picks.
    function refreshAttributes(element: HTMLElement, field: RecordField<K>) {
        for (const [name, value] of Object.entries(field.attributes ?? {})) {
            if (typeof value !== "function") continue;
            const next = value();
            if (next === false) element.removeAttribute(name);
            else element.setAttribute(name, next === true ? "" : String(next));
        }
    }

    /** Moves focus to a field's control (the first checkbox of a set), opening its section if it is closed. */
    export async function focusField(key: K) {
        await tick();
        const control = form?.querySelector<HTMLElement>(`#${CSS.escape(idOf(key))}`);
        // Nothing inside a closed <details> can take focus.
        const section = control?.closest<HTMLDetailsElement>("details.record-editor-section");
        if (section) section.open = true;
        control?.focus();
    }

    /** The DOM id of a field's control (the first checkbox of a set), for a link from an error summary. */
    export function fieldId(key: K): string {
        return idOf(key);
    }

    // After errors appear: the summary when the consumer draws one, else the first invalid field.
    async function focusErrors(first: K) {
        await tick();
        // An error in a closed section would go unseen.
        for (const section of form?.querySelectorAll<HTMLDetailsElement>(
            "details.record-editor-section[data-invalid]",
        ) ?? [])
            section.open = true;
        if (!errorSummary) return focusField(first);
        summary?.focus();
    }

    /** Moves focus to the first shown field that is not fixed, as after "Add and start another". */
    export function focusFirst() {
        const first = draft.fields.find(
            (field) =>
                field.kind !== "fixed" && !field.readOnly && !draft.hidden.includes(field.key),
        );
        if (first) void focusField(first.key);
    }

    /** Shows a refused write's errors (draft.reject) and focuses the first; returns its key. */
    export function reject(errors: Partial<Record<K, string>>): K | undefined {
        const first = draft.reject(errors);
        if (first !== undefined) void focusErrors(first);
        return first;
    }

    function confirm(intent?: string) {
        if (busy || readOnly) return;
        // Passed straight to onclick, confirm receives the click event: that is no intent.
        if (typeof intent !== "string") intent = undefined;
        const badInput: K[] = [];
        for (const field of draft.fields) {
            if (field.kind !== "date" || field.readOnly) continue;
            const input = form?.querySelector<HTMLInputElement>(`#${CSS.escape(idOf(field.key))}`);
            if (input?.validity.badInput) badInput.push(field.key);
        }
        const result = draft.confirm({ badInput });
        if (result.kind === "invalid") {
            void focusErrors(result.first);
            const fieldIds = Object.fromEntries(
                Object.keys(result.errors).map((key) => [key, idOf(key)]),
            ) as Partial<Record<K, string>>;
            oninvalid?.({ ...result, fieldIds, ...(intent === undefined ? {} : { intent }) });
        } else {
            onconfirm?.(intent === undefined ? result : { ...result, intent });
        }
    }

    function cancel() {
        if (busy) return;
        draft.cancel();
        oncancel?.();
    }

    // Enter and the default button are the primary action: no intent. A secondary action calls confirm(intent).
    function onsubmit(event: SubmitEvent) {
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
</script>

<!-- RecordEditor.svelte -->
<form
    bind:this={form}
    class={["record-editor", className]}
    aria-label={label}
    aria-busy={busy ? "true" : undefined}
    data-read-only={readOnly ? "" : undefined}
    novalidate
    {onsubmit}
    {...restProps}
>
    {#snippet errorText(id: string, error: string)}
        <p
            class="field-error record-editor-error"
            id={`${id}-error`}
        >
            {#if errorPrefix}<span class="field-error-prefix record-editor-error-prefix"
                    >{errorPrefix}</span
                >{" "}{/if}{error}
        </p>
    {/snippet}
    {#snippet count(field: RecordField<K>, id: string, value: string)}
        {#if field.characterCount && counter}
            {@const { max, ...options } = field.characterCount}
            <div
                class="record-editor-counter"
                id={`${id}-counter`}
            >
                {@render counter(counted(field.key, id, value, max, options))}
            </div>
        {/if}
    {/snippet}
    {#snippet row(field: RecordField<K>)}
        {@const id = idOf(field.key)}
        {@const value = snap.draft[field.key]}
        {@const error = snap.errors[field.key]}
        {#if readOnly || field.readOnly}
            <div
                class="field record-editor-field"
                data-key={field.key}
                data-kind={field.kind}
                data-read-only={field.readOnly ? "" : undefined}
            >
                {#if (field.kind === "custom" || field.kind === "list") && custom}
                    {@render custom(customField(field))}
                {:else}
                    <span
                        class="field-label record-editor-label"
                        id={`${id}-label`}>{field.label}</span
                    >
                    {#if field.kind === "set"}
                        <ul
                            class="record-editor-value"
                            {id}
                            aria-labelledby={`${id}-label`}
                        >
                            {#each chosenOptions(field, value) as option (option.value)}
                                <li lang={option.lang}>{option.label}</li>
                            {/each}
                        </ul>
                    {:else}
                        <span
                            class="record-editor-value"
                            {id}
                            aria-labelledby={`${id}-label ${id}`}>{valueText(field, value)}</span
                        >
                    {/if}
                    {#if field.hint}<p
                            class="field-description record-editor-hint"
                            id={`${id}-hint`}
                        >
                            {field.hint}
                        </p>{/if}
                {/if}
            </div>
        {:else if field.kind === "set"}
            <fieldset
                class="field record-editor-field"
                data-key={field.key}
                data-kind={field.kind}
                data-invalid={error ? "" : undefined}
                aria-describedby={describedBy(field)}
            >
                <legend class="field-label record-editor-label">{field.label}</legend>
                {#if field.hint}<p
                        class="field-description record-editor-hint"
                        id={`${id}-hint`}
                    >
                        {field.hint}
                    </p>{/if}
                {#if error}{@render errorText(id, error)}{/if}
                {#each field.options ?? [] as option, index (option.value)}
                    <label
                        class="record-editor-option"
                        lang={option.lang}
                    >
                        <input
                            type="checkbox"
                            id={index === 0 ? id : undefined}
                            value={option.value}
                            checked={itemsOf(value).includes(option.value)}
                            disabled={option.disabled}
                            onchange={(event) =>
                                toggle(field, option.value, event.currentTarget.checked)}
                        />
                        {option.label}
                    </label>
                {/each}
                {@render adjacent?.(customField(field))}
            </fieldset>
        {:else}
            <div
                class="field record-editor-field"
                data-key={field.key}
                data-kind={field.kind}
                data-invalid={error ? "" : undefined}
            >
                {#if field.kind === "fixed"}
                    <span
                        class="field-label record-editor-label"
                        id={`${id}-label`}>{field.label}</span
                    >
                    <span
                        class="record-editor-fixed"
                        {id}
                        aria-labelledby={`${id}-label ${id}`}>{value}</span
                    >
                    {#if field.hint}<p
                            class="field-description record-editor-hint"
                            id={`${id}-hint`}
                        >
                            {field.hint}
                        </p>{/if}
                {:else if field.ownLabel && custom}
                    {@render custom(customField(field))}
                    {@render adjacent?.(customField(field))}
                {:else}
                    <label
                        class="field-label record-editor-label"
                        for={id}>{field.label}</label
                    >
                    {#if field.hint}<p
                            class="field-description record-editor-hint"
                            id={`${id}-hint`}
                        >
                            {field.hint}
                        </p>{/if}
                    {#if error}{@render errorText(id, error)}{/if}
                    {#if adjacent}
                        <div class="record-editor-control-row">
                            {@render control(field, id, value, error)}
                            {@render adjacent(customField(field))}
                        </div>
                    {:else}
                        {@render control(field, id, value, error)}
                    {/if}
                    {@render count(field, id, value)}
                {/if}
            </div>
        {/if}
    {/snippet}
    {#snippet control(field: RecordField<K>, id: string, value: string, error: string | undefined)}
        {#if field.kind === "text"}
            <input
                class="record-editor-input"
                type="text"
                {id}
                {value}
                aria-describedby={describedBy(field)}
                aria-invalid={error ? "true" : undefined}
                oninput={(event) => draft.change(field.key, event.currentTarget.value)}
                onfocus={(event) => refreshAttributes(event.currentTarget, field)}
                {...resolveAttributes(field.attributes)}
            />
        {:else if field.kind === "paragraph"}
            <textarea
                class="record-editor-textarea"
                {id}
                {value}
                aria-describedby={describedBy(field)}
                aria-invalid={error ? "true" : undefined}
                oninput={(event) => draft.change(field.key, event.currentTarget.value)}
                onfocus={(event) => refreshAttributes(event.currentTarget, field)}
                {...resolveAttributes(field.attributes)}></textarea>
        {:else if field.kind === "date"}
            <input
                class="record-editor-input"
                type="date"
                {id}
                {value}
                aria-describedby={describedBy(field)}
                aria-invalid={error ? "true" : undefined}
                oninput={(event) => draft.change(field.key, event.currentTarget.value)}
                onfocus={(event) => refreshAttributes(event.currentTarget, field)}
                {...resolveAttributes(field.attributes)}
            />
        {:else if field.kind === "choice"}
            <select
                class="record-editor-select"
                {id}
                {value}
                aria-describedby={describedBy(field)}
                aria-invalid={error ? "true" : undefined}
                onchange={(event) => draft.change(field.key, event.currentTarget.value)}
                onfocus={(event) => refreshAttributes(event.currentTarget, field)}
                {...resolveAttributes(field.attributes)}
            >
                {#if !listed(field, value)}
                    <option
                        {value}
                        data-unlisted="">{field.unlistedLabel?.(value) ?? value}</option
                    >
                {/if}
                {#each field.options ?? [] as option (option.value)}
                    <option
                        value={option.value}
                        disabled={option.disabled}
                        lang={option.lang}>{option.label}</option
                    >
                {/each}
            </select>
        {:else if custom}
            {@render custom(customField(field))}
        {/if}
    {/snippet}
    {#if errorSummary && summaryItems.length > 0 && !readOnly}
        <div
            class="record-editor-error-summary"
            tabindex="-1"
            bind:this={summary}
        >
            {@render errorSummary({ errors: summaryItems })}
        </div>
    {/if}
    <div class="record-editor-fields">
        {#if sections}
            {#each sections as section (section.key)}
                {@const own = shown.filter((field) => section.fields.includes(field.key))}
                {@const invalid = own.some((field) => snap.errors[field.key])}
                {#if own.length && section.collapsible}
                    <details
                        class="record-editor-section"
                        data-section={section.key}
                        data-invalid={invalid ? "" : undefined}
                        open={section.open}
                    >
                        <summary
                            class="record-editor-section-legend"
                            id={`${uid}-section-${section.key}`}>{section.legend}</summary
                        >
                        <div
                            class="record-editor-section-fields"
                            role="group"
                            aria-labelledby={`${uid}-section-${section.key}`}
                        >
                            {#each own as field (field.key)}{@render row(field)}{/each}
                        </div>
                    </details>
                {:else if own.length}
                    <fieldset
                        class="record-editor-section"
                        data-section={section.key}
                        data-invalid={invalid ? "" : undefined}
                    >
                        <legend class="record-editor-section-legend">{section.legend}</legend>
                        <div class="record-editor-section-fields">
                            {#each own as field (field.key)}{@render row(field)}{/each}
                        </div>
                    </fieldset>
                {/if}
            {/each}
        {:else}
            {#each shown as field (field.key)}{@render row(field)}{/each}
        {/if}
        {@render children?.()}
    </div>
    {#if readOnly}
        <!-- A read-only editor has no actions: the surrounding dialog's close button closes it. -->
    {:else if actions}
        {@render actions({ busy, confirm, cancel })}
    {:else}
        <div class="record-editor-actions">
            <button
                class="record-editor-confirm"
                type="submit"
                aria-disabled={busy ? "true" : undefined}>{confirmLabel}</button
            >
            <button
                class="record-editor-cancel"
                type="button"
                aria-disabled={busy ? "true" : undefined}
                onclick={cancel}>{cancelLabel}</button
            >
        </div>
    {/if}
</form>
