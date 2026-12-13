<script lang="ts">
    // A split button with a three-item menu (tasks.md P75-T1).
    import SplitButton from "../components/SplitButton/SplitButton.svelte";

    let menuOpen = $state(false);
    let chosen = $state("");
</script>

<output id="state">{menuOpen ? "open" : "closed"}</output>
<output id="chosen">{chosen}</output>
<SplitButton
    label="Save options"
    primaryLabel="Save"
    menuLabel="More save options"
    bind:menuOpen
>
    <div role="menu">
        <button
            type="button"
            role="menuitem"
            onclick={() => (chosen = "draft")}>Save as draft</button
        >
        <button
            type="button"
            role="menuitem"
            onclick={() => (chosen = "copy")}>Save a copy</button
        >
    </div>
</SplitButton>
