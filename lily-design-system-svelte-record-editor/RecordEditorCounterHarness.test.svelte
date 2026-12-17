<script lang="ts">
    // Test harness: a record editor whose counter snippet draws the count as the consumer would (P86-T6).
    import RecordEditor from "./RecordEditor.svelte";
    import type { RecordDraft, RecordEditorCounter } from "./record-draft.js";

    let { draft, withCounter = true }: { draft: RecordDraft<string>; withCounter?: boolean } =
        $props();
</script>

{#snippet count(measure: RecordEditorCounter<string>)}
    <span
        class="character-counter"
        data-for={measure.id}
        data-over-limit={measure.over || undefined}
        >{measure.over
            ? `Over by ${-measure.remaining}`
            : `${measure.remaining} left of ${measure.max}`}</span
    >
{/snippet}

<RecordEditor
    {draft}
    label="Edit note"
    confirmLabel="Save"
    cancelLabel="Cancel"
    counter={withCounter ? count : undefined}
/>
