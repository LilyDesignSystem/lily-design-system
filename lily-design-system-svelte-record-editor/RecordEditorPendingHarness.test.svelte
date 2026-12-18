<script lang="ts">
    // Test harness: an editor whose confirmation takes time, and what `bind:pending` tells the page around it (P86-T6).
    import RecordEditor from "./RecordEditor.svelte";
    import type {
        RecordDraft,
        RecordEditorConfirmHandler,
        RecordEditorErrorSummary,
    } from "./record-draft.js";

    let {
        draft,
        onconfirm,
        oncancel = () => {},
    }: {
        draft: RecordDraft<string>;
        onconfirm: RecordEditorConfirmHandler<string>;
        oncancel?: () => void;
    } = $props();
    let pending = $state(false);
</script>

{#snippet errorSummary({ errors, formErrors }: RecordEditorErrorSummary<string>)}
    <h2>Problem</h2>
    {#each formErrors as message (message)}<p>{message}</p>{/each}
    {#each errors as { key, message } (key)}<p>{message}</p>{/each}
{/snippet}

<output>{pending ? "saving" : "idle"}</output>
<RecordEditor
    {draft}
    {onconfirm}
    {oncancel}
    {errorSummary}
    bind:pending
    label="Edit"
    confirmLabel="Save"
    cancelLabel="Cancel"
/>
