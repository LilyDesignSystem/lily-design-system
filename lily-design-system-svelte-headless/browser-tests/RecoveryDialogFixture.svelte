<script lang="ts">
    // A form in a modal dialog, and a recovery dialog opened above it when saving fails (tasks.md P85-T20, from the
    // Roadmaps integration). The page can close the form beneath while the recovery dialog is on top.
    import Dialog from "../components/Dialog/Dialog.svelte";

    let form = $state(false);
    let recovery = $state(false);
</script>

<button
    type="button"
    id="opener"
    onclick={() => (form = true)}>Edit member</button
>
<button
    type="button"
    id="close-form"
    onclick={() => (form = false)}>Close the form</button
>
<output id="state">{form ? "form" : "-"} {recovery ? "recovery" : "-"}</output>
<Dialog
    label="Edit member"
    bind:open={form}
>
    <input
        id="name"
        aria-label="Name"
    />
    <button
        type="button"
        id="save"
        onclick={() => (recovery = true)}>Save</button
    >
</Dialog>
<Dialog
    label="Saving failed"
    bind:open={recovery}
>
    <button
        type="button"
        id="retry">Retry</button
    >
    <button
        type="button"
        id="dismiss"
        onclick={() => (recovery = false)}>Close</button
    >
</Dialog>
