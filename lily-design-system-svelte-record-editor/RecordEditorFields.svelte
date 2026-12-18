<script
    lang="ts"
    generics="K extends string"
>
    // RecordEditorFields — a record draft's fields with no <form>, buttons or error summary, for a form the consumer already
    // has (tasks.md P86-T6). RecordEditor draws its own fields with it, so the two never differ.
    //
    // Props:
    //   draft — RecordDraft<K>, REQUIRED. From createRecordDraft. Several RecordEditorFields may share one draft: each shows
    //     the same values and errors.
    //   fields — readonly K[]. Only these fields of the draft, in the draft's order (one step or column of a form). Default:
    //     all. A field that no RecordEditorFields draws is still validated: its error would be seen by nobody.
    //   custom, adjacent, errorPrefix, requiredText, optionalText, counter, readOnly, sections — as on RecordEditor.
    //   idPrefix — string. The start of every control's id, `{idPrefix}-{key}`. Default: unique to this instance.
    //   children — Snippet. Content after the fields.
    //   class, ...restProps — onto the root <div class="record-editor-fields">.
    //
    // Methods:
    //   confirm() — validates the draft, shows the errors, focuses the first, and returns the draft's result. Call it from
    //     the form's submit handler. With several on one draft, pass every one's badInput() to draft.confirm instead.
    //   badInput() — the fields here holding text their value does not have (a date half typed), for draft.confirm({ badInput }).
    //   reject(errors, formErrors?) — shows a refused write's errors and focuses the first.
    // An error of the form as a whole (draft.formErrors, or the result's) is the consumer's to show: it has no field here.
    //   openErrors() — opens each closed section with an error, once drawn (after a tick()). focusField(key), focusFirst(), fieldId(key).
    //
    // The controls have no `name`, so a native submission does not carry them: the patch comes from the draft.

    import { tick, untrack, type Snippet } from "svelte";
    import type { ClassValue, SvelteHTMLElements } from "svelte/elements";
    import {
        controlOf,
        unreadInput,
        clearUnread,
        itemsOf,
        chosenOptions,
        valueOf,
        valueText,
        isInputKind,
        resolveAttributes,
        fieldMark,
        isRequired,
        type RecordDraft,
        type RecordDraftResult,
        type RecordDraftSnapshot,
        type RecordEditorCounter,
        type RecordEditorCustomField,
        type RecordField,
    } from "./record-draft.js";
    import { measureText } from "./text-length.js";
    import { checkSections, type RecordEditorSection } from "./record-draft.js";

    const uid = $props.id();
    let {
        draft,
        fields = undefined,
        custom = undefined,
        adjacent = undefined,
        errorPrefix = undefined,
        requiredText = undefined,
        optionalText = undefined,
        counter = undefined,
        readOnly = false,
        sections = undefined,
        idPrefix = uid,
        children = undefined,
        class: className = "",
        ...restProps
    }: {
        draft: RecordDraft<K>;
        /** Only these fields, in the draft's order. Default: all. */
        fields?: readonly K[];
        custom?: Snippet<[RecordEditorCustomField<K>]>;
        adjacent?: Snippet<[RecordEditorCustomField<K>]>;
        errorPrefix?: string;
        requiredText?: string;
        optionalText?: string;
        counter?: Snippet<[RecordEditorCounter<K>]>;
        readOnly?: boolean;
        sections?: readonly RecordEditorSection<K>[];
        /** The start of every control's id. Default: unique to this instance. */
        idPrefix?: string;
        children?: Snippet;
        class?: ClassValue;
    } & Omit<
        SvelteHTMLElements["div"],
        | "draft"
        | "fields"
        | "custom"
        | "adjacent"
        | "errorPrefix"
        | "requiredText"
        | "optionalText"
        | "counter"
        | "readOnly"
        | "sections"
        | "idPrefix"
        | "children"
        | "class"
    > = $props();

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

    // After a cancel, a reset or a new draft, text the browser could not read goes too.
    const start = $derived(snap.start);
    $effect(() => {
        void start;
        untrack(() => clearUnread(root, draft, idOf));
    });

    // This instance's fields, whether or not visibleWhen shows them now.
    const own = $derived.by(() => {
        void version; // draft.relabel gives the same draft new fields.
        return fields
            ? draft.fields.filter((field) => fields.includes(field.partOf ?? field.key))
            : draft.fields;
    });

    // A field drawn by the consumer needs the snippet that draws it; rendering nothing would hide the field.
    $effect.pre(() => {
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
        const undrawn = own.find(
            (field) => (field.kind === "custom" || field.kind === "list") && !custom,
        );
        if (undrawn)
            throw new Error(
                `RecordEditor: field "${undrawn.key}" is ${undrawn.kind} and no custom snippet draws it`,
            );
        const uncounted = readOnly
            ? undefined
            : own.find((field) => field.characterCount && !field.readOnly && !counter);
        if (uncounted)
            throw new Error(
                `RecordEditor: field "${uncounted.key}" has characterCount and no counter snippet draws it`,
            );
    });
    let root: HTMLElement | undefined = $state();
    // The fields to draw: visibleWhen hides the rest, and the draft neither validates nor patches those.
    const visible = $derived(own.filter((field) => !snap.hidden.includes(field.key)));
    // A group draws its own parts.
    const shown = $derived(visible.filter((field) => field.partOf === undefined));

    const idOf = (key: string) => `${idPrefix}-${key}`;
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

    /** The DOM id of a field's control (the first of several), for a link from an error summary. */
    export function fieldId(key: K): string {
        return controlOf(root, key, idOf(key))?.id || idOf(key);
    }

    /** Moves focus to a field's control (the first of several), opening its section if it is closed. */
    export async function focusField(key: K) {
        await tick();
        const control = controlOf(root, key, idOf(key));
        // Nothing inside a closed <details> can take focus.
        const section = control?.closest<HTMLDetailsElement>("details.record-editor-section");
        if (section) section.open = true;
        control?.focus();
    }

    /** Moves focus to the first shown field that can be edited, as after "Add and start another". */
    export function focusFirst() {
        const first = shown.find((field) => field.kind !== "fixed" && !field.readOnly);
        if (first) void focusField(first.key);
    }

    /** Opens each closed section with an error, which would otherwise go unseen. Call it once the errors are drawn. */
    export function openErrors() {
        for (const section of root?.querySelectorAll<HTMLDetailsElement>(
            "details.record-editor-section[data-invalid]",
        ) ?? [])
            section.open = true;
    }

    /** The fields here holding text their value does not have (a date half typed), for draft.confirm({ badInput }). */
    export function badInput(): K[] {
        return unreadInput(
            root,
            draft,
            idOf,
            own.map((field) => field.key),
        );
    }

    async function focusErrors(first: K) {
        await tick();
        openErrors();
        await focusField(first);
    }

    /** Validates the draft, shows the errors and focuses the first; returns the draft's result. */
    export function confirm(): RecordDraftResult<K> {
        const result = draft.confirm({ badInput: badInput() });
        if (result.kind === "invalid" && result.first !== undefined) void focusErrors(result.first);
        return result;
    }

    /** Shows a refused write's errors (draft.reject) and focuses the first; returns its key. */
    export function reject(
        errors: Partial<Record<K, string>>,
        formErrors?: string | readonly string[],
    ): K | undefined {
        const first = draft.reject(errors, formErrors);
        if (first !== undefined) void focusErrors(first);
        return first;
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

<!-- RecordEditorFields.svelte -->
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
{#snippet mark(field: RecordField<K>)}
    {@const words = fieldMark(field, { requiredText, optionalText, readOnly })}
    {#if words}{" "}<span class={words.className}>{words.text}</span>{/if}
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
    {#if field.kind === "group"}
        <fieldset
            class="field record-editor-field"
            data-key={field.key}
            data-kind={field.kind}
            data-invalid={error ? "" : undefined}
            data-required={isRequired(field, readOnly) ? "true" : undefined}
            data-read-only={field.readOnly ? "" : undefined}
            aria-describedby={field.hint ? `${id}-hint` : undefined}
        >
            <legend class="field-label record-editor-label"
                >{field.label}{@render mark(field)}</legend
            >
            {#if field.hint}<p
                    class="field-description record-editor-hint"
                    id={`${id}-hint`}
                >
                    {field.hint}
                </p>{/if}
            {#if error}{@render errorText(id, error)}{/if}
            {#each visible.filter((part) => part.partOf === field.key) as part (part.key)}
                {@render row(part)}
            {/each}
        </fieldset>
    {:else if readOnly || field.readOnly}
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
            data-required={isRequired(field, readOnly) ? "true" : undefined}
            aria-describedby={describedBy(field)}
        >
            <legend class="field-label record-editor-label"
                >{field.label}{@render mark(field)}</legend
            >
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
            data-required={isRequired(field, readOnly) ? "true" : undefined}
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
                {#key snap.start}
                    {@render custom(customField(field))}
                {/key}
                {@render adjacent?.(customField(field))}
            {:else}
                {#if field.kind === "checkbox"}
                    <label class="record-editor-option">
                        <input
                            type="checkbox"
                            {id}
                            checked={value === "true"}
                            aria-describedby={describedBy(field)}
                            aria-invalid={inError(field) ? "true" : undefined}
                            onchange={(event) =>
                                draft.change(field.key, event.currentTarget.checked ? "true" : "")}
                            onfocus={(event) => refreshAttributes(event.currentTarget, field)}
                            {...resolveAttributes(field.attributes)}
                        />
                        {field.label}{@render mark(field)}
                    </label>
                {:else}
                    <label
                        class="field-label record-editor-label"
                        for={id}>{field.label}{@render mark(field)}</label
                    >
                {/if}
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
    {#if isInputKind(field.kind)}
        <input
            class="record-editor-input"
            type={field.kind}
            step={field.kind === "number" ? "any" : undefined}
            {id}
            {value}
            aria-describedby={describedBy(field)}
            aria-invalid={inError(field) ? "true" : undefined}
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
            aria-invalid={inError(field) ? "true" : undefined}
            oninput={(event) => draft.change(field.key, event.currentTarget.value)}
            onfocus={(event) => refreshAttributes(event.currentTarget, field)}
            {...resolveAttributes(field.attributes)}></textarea>
    {:else if field.kind === "choice"}
        <select
            class="record-editor-select"
            {id}
            {value}
            aria-describedby={describedBy(field)}
            aria-invalid={inError(field) ? "true" : undefined}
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
        {#key snap.start}
            {@render custom(customField(field))}
        {/key}
    {/if}
{/snippet}
<div
    bind:this={root}
    class={["record-editor-fields", className]}
    {...restProps}
>
    {#if sections}
        {#each sections as section (section.key)}
            {@const inside = shown.filter((field) => section.fields.includes(field.key))}
            {@const invalid = visible.some(
                (field) =>
                    section.fields.includes(field.partOf ?? field.key) && snap.errors[field.key],
            )}
            {#if inside.length && section.collapsible}
                <details
                    class="record-editor-section"
                    data-section={section.key}
                    data-invalid={invalid ? "" : undefined}
                    open={section.open}
                >
                    <summary
                        class="record-editor-section-legend"
                        id={`${idPrefix}-section-${section.key}`}>{section.legend}</summary
                    >
                    <div
                        class="record-editor-section-fields"
                        role="group"
                        aria-labelledby={`${idPrefix}-section-${section.key}`}
                    >
                        {#each inside as field (field.key)}{@render row(field)}{/each}
                    </div>
                </details>
            {:else if inside.length}
                <fieldset
                    class="record-editor-section"
                    data-section={section.key}
                    data-invalid={invalid ? "" : undefined}
                >
                    <legend class="record-editor-section-legend">{section.legend}</legend>
                    <div class="record-editor-section-fields">
                        {#each inside as field (field.key)}{@render row(field)}{/each}
                    </div>
                </fieldset>
            {/if}
        {/each}
    {:else}
        {#each shown as field (field.key)}{@render row(field)}{/each}
    {/if}
    {@render children?.()}
</div>
