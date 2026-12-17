<script lang="ts">
    // RecordEditor inside a dialog the caller owns (tasks.md P96-T21; the Roadmaps tracker, "Dialog parts"). Use this
    // when the page already has its own dialog: the form is the same, only the surface changes. Here the surface is a
    // native <dialog class="dialog"> opened with showModal(), which is what @lilydesignsystem/svelte-headless's
    // <Dialog label bind:open> renders; with that component, pass the heading's id as aria-labelledby and drop the
    // action below. The caller owns the heading, the dismiss button and closing; the form brings its fields, errors
    // and its footer of actions (record-editor-actions). Every string is the caller's.
    import RecordEditor from "../RecordEditor.svelte";
    import {
        createRecordDraft,
        required,
        type RecordDraft,
        type RecordField,
    } from "../record-draft.js";

    type Key = "title" | "statusLabel";
    const fields: RecordField<Key>[] = [
        {
            key: "title",
            kind: "text",
            label: "Product name",
            validate: required("Enter a product name"),
        },
        { key: "statusLabel", kind: "text", label: "Status" },
    ];

    let open = $state(false);
    let draft: RecordDraft<Key> | undefined = $state();
    let staged = $state("");
    let opener: HTMLButtonElement | undefined = $state();

    function edit() {
        draft = createRecordDraft(fields, { title: "", statusLabel: "Beta" });
        open = true;
    }
    function close() {
        open = false;
        opener?.focus();
    }
    // A real modal: the page behind is inert, Tab stays in, Escape asks to close.
    function modal(node: HTMLDialogElement) {
        node.showModal();
        return {
            destroy() {
                if (node.open) node.close();
            },
        };
    }
</script>

<button
    type="button"
    bind:this={opener}
    onclick={edit}>Edit product</button
>
<output>{staged}</output>

{#if open && draft}
    <dialog
        class="dialog"
        aria-labelledby="caller-owned-heading"
        aria-modal="true"
        use:modal
        oncancel={(event) => {
            event.preventDefault();
            close();
        }}
    >
        <h2 id="caller-owned-heading">Edit product</h2>
        <button
            class="button"
            type="button"
            onclick={close}>Close</button
        >
        <RecordEditor
            {draft}
            label="Product"
            confirmLabel="Done"
            cancelLabel="Cancel"
            onconfirm={({ patch }) => {
                staged = JSON.stringify(patch);
                close();
            }}
            oncancel={close}
        />
    </dialog>
{/if}
