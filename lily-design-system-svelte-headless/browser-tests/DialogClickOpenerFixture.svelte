<script lang="ts">
    // A button that does not take focus when clicked, as in Safari, opening a modal Dialog (P87-T14).
    import Dialog from "../components/Dialog/Dialog.svelte";
    let open = $state(false);
</script>

<button
    type="button"
    id="opener"
    onmousedown={(event) => event.preventDefault()}
    onclick={() => (open = true)}>Open</button
>
<Dialog
    bind:open
    label="Details"
>
    <button
        type="button"
        id="inside"
        onclick={() => (open = false)}>Close</button
    >
</Dialog>
