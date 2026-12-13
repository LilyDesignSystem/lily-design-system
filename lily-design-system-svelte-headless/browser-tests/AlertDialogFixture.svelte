<script lang="ts">
    // An alert dialog with its opener (tasks.md P75-T1).
    import AlertDialog from "../components/AlertDialog/AlertDialog.svelte";

    let open = $state(false);
</script>

<button
    type="button"
    id="opener"
    onclick={() => (open = true)}>Delete</button
>
<button
    type="button"
    id="behind">Behind</button
>
<output id="state">{open ? "open" : "closed"}</output>
<AlertDialog
    title="Delete the file?"
    description="This cannot be undone."
    bind:open
>
    <button
        type="button"
        id="cancel"
        onclick={() => (open = false)}>Cancel</button
    >
</AlertDialog>
