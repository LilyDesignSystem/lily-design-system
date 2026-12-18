<script lang="ts">
    // Test harness: a record editor with the consumer's error summary, links to each field by fieldId (P86-T6).
    import RecordEditor from "./RecordEditor.svelte";
    import type {
        RecordDraft,
        RecordEditorErrorSummary,
        RecordEditorInvalid,
    } from "./record-draft.js";

    let {
        draft,
        oninvalid = undefined,
        withSummary = true,
    }: {
        draft: RecordDraft<string>;
        oninvalid?: (result: RecordEditorInvalid<string>) => void;
        withSummary?: boolean;
    } = $props();
    let editor: RecordEditor<string> | undefined = $state();
    export const api = () => editor!;
</script>

{#snippet summary({ errors, formErrors }: RecordEditorErrorSummary<string>)}
    <h2>There is a problem</h2>
    <ul>
        {#each formErrors as message (message)}<li>{message}</li>{/each}
        {#each errors as error (error.key)}
            <li><a href={`#${error.id}`}>{error.label}: {error.message}</a></li>
        {/each}
    </ul>
{/snippet}

<RecordEditor
    bind:this={editor}
    {draft}
    label="Edit patient"
    confirmLabel="Save"
    cancelLabel="Cancel"
    {oninvalid}
    errorSummary={withSummary ? summary : undefined}
/>
