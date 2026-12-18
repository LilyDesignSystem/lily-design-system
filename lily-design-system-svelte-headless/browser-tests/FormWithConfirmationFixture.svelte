<script lang="ts">
    // recipes/dialog/form-with-confirmation.html in Svelte (tasks.md P85-T18).
    import Dialog from "../components/Dialog/Dialog.svelte";
    import AlertDialog from "../components/AlertDialog/AlertDialog.svelte";

    let open = $state(false);
    let asking = $state(false);
    let values = $state<Record<string, string>>({});
    let keep: HTMLButtonElement | undefined = $state();
    const changed = $derived(Object.values(values).some(Boolean));
    const fields = Array.from({ length: 20 }, (_, i) => `Field ${i + 1}`);
</script>

<button
    type="button"
    onclick={() => (open = true)}>Edit</button
>

<Dialog
    aria-labelledby="edit-heading"
    bind:open={() => open, (value) => (value || !changed ? (open = value) : (asking = true))}
>
    <form class="form">
        <div class="dialog-header"><h2 id="edit-heading">Edit contact details</h2></div>
        <div class="dialog-body">
            {#each fields as name (name)}
                <p>
                    <label
                        >{name}
                        <input
                            aria-label={name}
                            bind:value={values[name]}
                        /></label
                    >
                </p>
            {/each}
        </div>
        <div class="dialog-actions">
            <button type="button">Save changes</button>
            <button
                type="button"
                onclick={() => (changed ? (asking = true) : (open = false))}>Cancel</button
            >
        </div>
    </form>
</Dialog>

<AlertDialog
    title="Discard your changes?"
    bind:open={asking}
    initialFocus={() => keep}
>
    <button
        type="button"
        onclick={() => {
            values = {};
            asking = false;
            open = false;
        }}>Discard changes</button
    >
    <button
        bind:this={keep}
        type="button"
        onclick={() => (asking = false)}>Keep editing</button
    >
</AlertDialog>
