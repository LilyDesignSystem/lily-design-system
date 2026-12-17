<script lang="ts">
    // A modal dialog that a backdrop click closes (closeOnBackdrop, tasks.md P85-T16), and its opener.
    import Dialog from "../components/Dialog/Dialog.svelte";

    let open = $state(false);
</script>

<button
    type="button"
    id="opener"
    onclick={() => (open = true)}>Open</button
>
<output id="state">{open ? "open" : "closed"}</output>
<Dialog
    label="Edit"
    closeOnBackdrop
    bind:open
>
    <p id="inside">Notes</p>
    <button
        type="button"
        id="first">Save</button
    >
</Dialog>
