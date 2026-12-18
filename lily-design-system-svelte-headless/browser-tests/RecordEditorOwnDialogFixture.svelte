<script lang="ts">
    // "In a dialog of your own" in the record editor's index.md (tasks.md P85-T12): the editor in the headless Dialog.
    import Dialog from "../components/Dialog/Dialog.svelte";
    import RecordEditor from "../../lily-design-system-svelte-record-editor/RecordEditor.svelte";
    import {
        createRecordDraft,
        type RecordDraft,
        type RecordField,
    } from "../../lily-design-system-svelte-record-editor/record-draft.js";

    type Key = "name" | "town";
    let { send }: { send: (patch: object) => Promise<string | undefined> } = $props();
    const fields: RecordField<Key>[] = [
        { key: "name", kind: "text", label: "Name" },
        { key: "town", kind: "text", label: "Town" },
    ];
    let open = $state(false);
    let pending = $state(false);
    let draft: RecordDraft<Key> | undefined = $state();

    function edit() {
        draft = createRecordDraft(fields, { name: "Sam", town: "Cardiff" });
        open = true;
    }

    async function save({ patch }: { patch: object }) {
        const formErrors = await send(patch);
        if (formErrors) return { formErrors };
        open = false;
    }
</script>

<button
    type="button"
    onclick={edit}>Edit</button
>
<Dialog
    bind:open
    dismissible={!pending}
    aria-labelledby="edit-heading"
>
    <h2 id="edit-heading">Edit contact details</h2>
    {#if draft}
        <RecordEditor
            {draft}
            label="Contact details"
            confirmLabel="Save"
            cancelLabel="Cancel"
            onconfirm={save}
            oncancel={() => (open = false)}
            bind:pending
        />
    {/if}
    <p id="inside">A warning inside the dialog</p>
</Dialog>
<p
    id="outside"
    style="position: fixed; inset: 0; margin: 0; z-index: 2147483647"
>
    A warning at the end of the page
</p>
