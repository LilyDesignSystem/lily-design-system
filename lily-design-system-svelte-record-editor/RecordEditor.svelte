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
    //   onconfirm — (result: { kind: "done"; patch; base }) => void. After a valid confirmation. An unchanged edit
    //     has an empty patch: stage nothing.
    //   oninvalid — (result: { kind: "invalid"; first; errors }) => void. After an invalid one; focus is already on
    //     the first invalid control.
    //   oncancel — () => void. After Cancel; the draft is back to its opening values.
    //   custom — Snippet<[RecordEditorCustomField<K>]>. Renders `custom` and `list` fields (tags, an outline).
    //   actions — Snippet<[RecordEditorActions]>. Replaces the two default buttons.
    //   children — Snippet. Content after the fields, before the actions.
    //   class, ...restProps — onto the <form>.
    //
    // Keyboard: Enter in a text field confirms (native form submission); Tab moves through the fields. The form
    // handles no Escape: a nested widget handles its own first, and the surrounding dialog owns closing.
    //
    // Accessibility: each control has a <label for>, its hint and error linked with aria-describedby, and
    // aria-invalid when in error. Errors are not live regions: an invalid confirmation moves focus to the first
    // invalid control, which reads its error once.

    import { tick, type Snippet } from "svelte";
    import {
        itemsOf,
        valueOf,
        type RecordDraft,
        type RecordDraftResult,
        type RecordDraftSnapshot,
        type RecordEditorActions,
        type RecordEditorCustomField,
        type RecordField,
    } from "./record-draft.js";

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
        actions = undefined,
        children = undefined,
        class: className = "",
        ...restProps
    }: {
        draft: RecordDraft<K>;
        label: string;
        confirmLabel?: string;
        cancelLabel?: string;
        busy?: boolean;
        onconfirm?: (result: Extract<RecordDraftResult<K>, { kind: "done" }>) => void;
        oninvalid?: (result: Extract<RecordDraftResult<K>, { kind: "invalid" }>) => void;
        oncancel?: () => void;
        custom?: Snippet<[RecordEditorCustomField<K>]>;
        actions?: Snippet<[RecordEditorActions]>;
        children?: Snippet;
        class?: string;
        [key: string]: unknown;
    } = $props();

    const uid = $props.id();

    // A field drawn by the consumer needs the snippet that draws it; rendering nothing would hide the field.
    $effect.pre(() => {
        const undrawn = draft.fields.find(
            (field) => (field.kind === "custom" || field.kind === "list") && !custom,
        );
        if (undrawn)
            throw new Error(
                `RecordEditor: field "${undrawn.key}" is ${undrawn.kind} and no custom snippet draws it`,
            );
        if (!actions && (confirmLabel === undefined || cancelLabel === undefined))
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

    /** Moves focus to a field's control (the first checkbox of a set). */
    export async function focusField(key: K) {
        await tick();
        form?.querySelector<HTMLElement>(`#${CSS.escape(idOf(key))}`)?.focus();
    }

    /** Moves focus to the first field that is not fixed, as after "Add and start another". */
    export function focusFirst() {
        const first = draft.fields.find((field) => field.kind !== "fixed");
        if (first) void focusField(first.key);
    }

    function confirm() {
        if (busy) return;
        const badInput: K[] = [];
        for (const field of draft.fields) {
            if (field.kind !== "date") continue;
            const input = form?.querySelector<HTMLInputElement>(`#${CSS.escape(idOf(field.key))}`);
            if (input?.validity.badInput) badInput.push(field.key);
        }
        const result = draft.confirm({ badInput });
        if (result.kind === "invalid") {
            void focusField(result.first);
            oninvalid?.(result);
        } else {
            onconfirm?.(result);
        }
    }

    function cancel() {
        if (busy) return;
        draft.cancel();
        oncancel?.();
    }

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
    class={`record-editor ${className}`}
    aria-label={label}
    aria-busy={busy ? "true" : undefined}
    novalidate
    {onsubmit}
    {...restProps}
>
    {#each draft.fields as field (field.key)}
        {@const id = idOf(field.key)}
        {@const value = snap.draft[field.key]}
        {@const error = snap.errors[field.key]}
        {#if field.kind === "set"}
            <fieldset
                class="record-editor-field"
                data-key={field.key}
                data-kind={field.kind}
                data-invalid={error ? "" : undefined}
                aria-describedby={describedBy(field)}
            >
                <legend class="record-editor-label">{field.label}</legend>
                {#if field.hint}<p
                        class="record-editor-hint"
                        id={`${id}-hint`}
                    >
                        {field.hint}
                    </p>{/if}
                {#if error}<p
                        class="record-editor-error"
                        id={`${id}-error`}
                    >
                        {error}
                    </p>{/if}
                {#each field.options ?? [] as option, index (option.value)}
                    <label class="record-editor-option">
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
            </fieldset>
        {:else}
            <div
                class="record-editor-field"
                data-key={field.key}
                data-kind={field.kind}
                data-invalid={error ? "" : undefined}
            >
                {#if field.kind === "fixed"}
                    <span
                        class="record-editor-label"
                        id={`${id}-label`}>{field.label}</span
                    >
                    <span
                        class="record-editor-fixed"
                        {id}
                        aria-labelledby={`${id}-label ${id}`}>{value}</span
                    >
                    {#if field.hint}<p
                            class="record-editor-hint"
                            id={`${id}-hint`}
                        >
                            {field.hint}
                        </p>{/if}
                {:else}
                    <label
                        class="record-editor-label"
                        for={id}>{field.label}</label
                    >
                    {#if field.hint}<p
                            class="record-editor-hint"
                            id={`${id}-hint`}
                        >
                            {field.hint}
                        </p>{/if}
                    {#if error}<p
                            class="record-editor-error"
                            id={`${id}-error`}
                        >
                            {error}
                        </p>{/if}
                    {#if field.kind === "text"}
                        <input
                            class="record-editor-input"
                            type="text"
                            {id}
                            {value}
                            aria-describedby={describedBy(field)}
                            aria-invalid={error ? "true" : undefined}
                            oninput={(event) => draft.change(field.key, event.currentTarget.value)}
                            {...field.attributes}
                        />
                    {:else if field.kind === "paragraph"}
                        <textarea
                            class="record-editor-textarea"
                            {id}
                            {value}
                            aria-describedby={describedBy(field)}
                            aria-invalid={error ? "true" : undefined}
                            oninput={(event) => draft.change(field.key, event.currentTarget.value)}
                            {...field.attributes}></textarea>
                    {:else if field.kind === "date"}
                        <input
                            class="record-editor-input"
                            type="date"
                            {id}
                            {value}
                            aria-describedby={describedBy(field)}
                            aria-invalid={error ? "true" : undefined}
                            oninput={(event) => draft.change(field.key, event.currentTarget.value)}
                            {...field.attributes}
                        />
                    {:else if field.kind === "choice"}
                        <select
                            class="record-editor-select"
                            {id}
                            {value}
                            aria-describedby={describedBy(field)}
                            aria-invalid={error ? "true" : undefined}
                            onchange={(event) => draft.change(field.key, event.currentTarget.value)}
                            {...field.attributes}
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
                                    disabled={option.disabled}>{option.label}</option
                                >
                            {/each}
                        </select>
                    {:else if custom}
                        {@render custom({
                            field,
                            value,
                            change: (next: string) => draft.change(field.key, next),
                            id,
                            describedBy: describedBy(field),
                            invalid: Boolean(error),
                            error,
                        })}
                    {/if}
                {/if}
            </div>
        {/if}
    {/each}
    {@render children?.()}
    {#if actions}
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
