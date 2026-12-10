<script lang="ts">
    // A page with a modal dialog, its opener and a control behind it.
    import Dialog from "../components/Dialog/Dialog.svelte";

    let open = $state(false);
</script>

<button
    type="button"
    id="opener"
    onclick={() => (open = true)}>Open</button
>
<button
    type="button"
    id="behind">Behind</button
>
<output id="state">{open ? "open" : "closed"}</output>
<Dialog
    label="Confirm"
    bind:open
>
    <p>Are you sure?</p>
    <button
        type="button"
        id="first">Cancel</button
    >
    <button
        type="button"
        id="close"
        onclick={() => (open = false)}>Confirm</button
    >
</Dialog>
