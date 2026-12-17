<script
    lang="ts"
    module
>
    /** One side's value: plain text (with its language), a list of parts for structured content, or nothing. */
    export type ComparedValue = { text?: string; lang?: string; items?: string[] };
    /** One field: an id the caller stores choices under, its visible name, and the value from each source. */
    export type ComparedField = {
        id: string;
        name: string;
        values: [ComparedValue, ComparedValue];
    };
    /** Where a value came from, such as "Your version" and "Published version". */
    export type ComparedSource = { id: string; label: string };
</script>

<script lang="ts">
    // RecordComparison: a composition, not a catalog component (tasks.md P96-T18, from the Roadmaps tracker's "Reviewing
    // and publishing changes"). One Diff per field, each holding two labelled values, and an optional choice between them.
    //
    // - Each side is a <dl>: its source (dt) then its value (dd), so when a narrow container stacks the sides (CSS only,
    //   nothing re-renders) each value still sits under the name of its source, and the reading order is label, value,
    //   label, value.
    // - The field's name is a visible heading that names its Diff group. With choose, each side's radio is named by its
    //   source and the field ("Your version Title", from aria-labelledby, so no words are joined here) and described by
    //   its value, so a choice made from the forms list is still an informed one.
    // - The two radios of a field share a name: Tab reaches the field, the arrow keys choose (native radio behaviour).
    // - The choices are the caller's (bindable choices, keyed by field id). Resizing changes only CSS, so a choice, and
    //   focus, survive it.
    // - An empty value shows the caller's emptyText, never a blank or a dash. A value's lang is kept (Welsh text read in
    //   Welsh). items render as a list, for structured content.
    // - Roadmaps-side, not here: version checks, merge rules and what happens after another person's write.
    import "#lib/css/review-and-lists.css";
    import Diff from "#lib/components/Diff/Diff.svelte";

    let {
        fields,
        sources,
        choices = $bindable({}),
        choose = false,
        emptyText,
        headingLevel = 3,
    }: {
        fields: ComparedField[];
        /** The two sources, in reading order. */
        sources: [ComparedSource, ComparedSource];
        /** The chosen source id for each field id. Bindable. */
        choices?: Record<string, string>;
        /** Offer a choice between the two values of each field. */
        choose?: boolean;
        /** Shown in place of an empty value. */
        emptyText: string;
        /** The level of each field's heading. */
        headingLevel?: 2 | 3 | 4 | 5 | 6;
    } = $props();

    const uid = $props.id();
    const id = (...parts: (string | number)[]) => ["record-comparison", uid, ...parts].join("-");
    const isEmpty = (value: ComparedValue) => !value.items?.length && !value.text;

    function pick(fieldId: string, sourceId: string) {
        choices = { ...choices, [fieldId]: sourceId };
    }
</script>

<div
    class="record-comparison"
    data-choose={choose ? "" : undefined}
>
    {#each fields as field (field.id)}
        {@const nameId = id(field.id, "name")}
        <div
            class="record-comparison-field"
            data-field={field.id}
            data-chosen={choices[field.id]}
        >
            <svelte:element
                this={`h${headingLevel}`}
                id={nameId}
                class="record-comparison-field-name">{field.name}</svelte:element
            >
            <Diff aria-labelledby={nameId}>
                {#each sources as source, index (source.id)}
                    {@const value = field.values[index]}
                    {@const labelId = id(field.id, source.id, "label")}
                    {@const valueId = id(field.id, source.id, "value")}
                    <dl
                        class="diff-side"
                        data-source={source.id}
                    >
                        <dt class="diff-side-label">
                            {#if choose}
                                <label>
                                    <input
                                        type="radio"
                                        name={id(field.id)}
                                        value={source.id}
                                        checked={choices[field.id] === source.id}
                                        aria-labelledby="{labelId} {nameId}"
                                        aria-describedby={valueId}
                                        onchange={() => pick(field.id, source.id)}
                                    />
                                    <span id={labelId}>{source.label}</span>
                                </label>
                            {:else}
                                <span id={labelId}>{source.label}</span>
                            {/if}
                        </dt>
                        <dd
                            class="diff-side-value"
                            id={valueId}
                            lang={isEmpty(value) ? undefined : value.lang}
                            data-empty={isEmpty(value) ? "" : undefined}
                        >
                            {#if isEmpty(value)}
                                <i>{emptyText}</i>
                            {:else if value.items?.length}
                                <ul>
                                    {#each value.items as item, i (i)}
                                        <li>{item}</li>
                                    {/each}
                                </ul>
                            {:else}
                                {value.text}
                            {/if}
                        </dd>
                    </dl>
                {/each}
            </Diff>
        </div>
    {/each}
</div>
