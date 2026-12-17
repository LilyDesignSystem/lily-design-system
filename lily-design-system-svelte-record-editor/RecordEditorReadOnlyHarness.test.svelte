<script lang="ts">
    // Test harness: a read-only record editor with a custom field (tasks.md P86-T6).
    import RecordEditor from "./RecordEditor.svelte";
    import type { RecordDraft, RecordEditorCustomField } from "./record-draft.js";

    let {
        draft,
        readOnly = true,
        onconfirm = undefined,
        oninvalid = undefined,
    }: {
        draft: RecordDraft<string>;
        readOnly?: boolean;
        onconfirm?: () => void;
        oninvalid?: () => void;
    } = $props();
</script>

{#snippet custom(field: RecordEditorCustomField<string>)}
    <p
        class="custom-drawn"
        data-read-only={field.readOnly ? "" : undefined}
    >
        {field.label}: {field.value}
    </p>
{/snippet}

<RecordEditor
    {draft}
    label="Patient"
    {readOnly}
    {custom}
    {onconfirm}
    {oninvalid}
    confirmLabel={readOnly ? undefined : "Save"}
    cancelLabel={readOnly ? undefined : "Cancel"}
/>
