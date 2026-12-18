<script lang="ts">
    // Test harness: a custom field of three text boxes, as date-field draws, none with the field's own id (P86-T6).
    import RecordEditor from "./RecordEditor.svelte";
    import type {
        RecordDraft,
        RecordEditorCustomField,
        RecordEditorErrorSummary,
    } from "./record-draft.js";

    let {
        draft,
        ondone = () => {},
        withSummary = false,
    }: {
        draft: RecordDraft<string>;
        ondone?: (patch: Record<string, string | undefined>) => void;
        withSummary?: boolean;
    } = $props();
    let editor: RecordEditor<string> | undefined = $state();
    export const api = () => editor!;

    let parts = $state({ day: "", month: "", year: "" });
    const names = ["day", "month", "year"] as const;
</script>

{#snippet custom({ id, change, label }: RecordEditorCustomField<string>)}
    <fieldset>
        <legend>{label}</legend>
        {#each names as part (part)}
            <label for={`${id}-${part}`}>{part}</label>
            <input
                id={`${id}-${part}`}
                bind:value={parts[part]}
                oninput={() =>
                    change(
                        names.every((name) => parts[name])
                            ? `${parts.year}-${parts.month}-${parts.day}`
                            : "",
                    )}
            />
        {/each}
    </fieldset>
{/snippet}
{#snippet summary({ errors }: RecordEditorErrorSummary<string>)}
    {#each errors as error (error.key)}<a href={`#${error.id}`}>{error.message}</a>{/each}
{/snippet}

<RecordEditor
    bind:this={editor}
    {draft}
    {custom}
    label="Edit"
    confirmLabel="Save"
    cancelLabel="Cancel"
    errorSummary={withSummary ? summary : undefined}
    onconfirm={({ patch }) => ondone(patch)}
/>
