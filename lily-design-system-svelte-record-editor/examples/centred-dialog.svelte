<script lang="ts">
    // RecordEditor in RecordEditorDialog, centred, showing all five dialog parts (tasks.md P96-T21): the surface
    // (record-editor-dialog), the heading (record-editor-dialog-heading, the dialog's name), the dismiss button
    // (record-editor-dialog-close), the scrolling body (record-editor-dialog-body, a named region when it overflows) and
    // a footer outside the body (record-editor-dialog-actions) for an action that is not part of the form. The form's own
    // Done and Cancel stay in record-editor-actions. Every string is the caller's.
    import RecordEditor from "../RecordEditor.svelte";
    import RecordEditorDialog from "../RecordEditorDialog.svelte";
    import {
        createRecordDraft,
        required,
        type RecordDraft,
        type RecordField,
    } from "../record-draft.js";

    type Key = "title" | "vision";
    const fields: RecordField<Key>[] = [
        {
            key: "title",
            kind: "text",
            label: "Product name",
            validate: required("Enter a product name"),
        },
        { key: "vision", kind: "paragraph", label: "Vision" },
    ];

    let open = $state(false);
    let draft: RecordDraft<Key> | undefined = $state();
    let staged = $state("");

    function edit() {
        draft = createRecordDraft(fields, {
            title: "",
            vision: "One record, wherever the patient is seen.",
        });
        open = true;
    }
</script>

<button
    type="button"
    onclick={edit}>Edit product</button
>
<output>{staged}</output>

<RecordEditorDialog
    bind:open
    heading="Edit product"
    closeLabel="Close"
    onrequestclose={() => (open = false)}
>
    {#if draft}
        <RecordEditor
            {draft}
            label="Product"
            errorPrefix="Error:"
            confirmLabel="Done"
            cancelLabel="Cancel"
            onconfirm={({ patch }) => {
                staged = JSON.stringify(patch);
                open = false;
            }}
            oncancel={() => (open = false)}
        />
    {/if}
    {#snippet actions()}
        <button
            type="button"
            onclick={() => {
                staged = "archive";
                open = false;
            }}>Archive this product</button
        >
    {/snippet}
</RecordEditorDialog>
