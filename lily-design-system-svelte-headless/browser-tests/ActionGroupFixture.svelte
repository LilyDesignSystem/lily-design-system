<script lang="ts">
    // An action group of three buttons with an overflow menu (tasks.md P75-T1).
    import ActionGroup from "../components/ActionGroup/ActionGroup.svelte";

    let overflowOpen = $state(false);
</script>

<output id="state">{overflowOpen ? "open" : "closed"}</output>
<ActionGroup
    label="Text"
    overflowLabel="More actions"
    bind:overflowOpen
>
    <button type="button">Cut</button>
    <button type="button">Copy</button>
    <button type="button">Paste</button>
    {#snippet overflow()}
        <button
            type="button"
            id="overflow-item">Select all</button
        >
    {/snippet}
</ActionGroup>
