<script lang="ts">
    // A contextual help button and a control outside it (tasks.md P75-T1).
    import ContextualHelp from "../components/ContextualHelp/ContextualHelp.svelte";

    let expanded = $state(false);
</script>

<output id="state">{expanded ? "open" : "closed"}</output>
<ContextualHelp
    label="About NHS numbers"
    triggerLabel="?"
    bind:expanded
>
    <p>Your NHS number is on letters from your GP.</p>
</ContextualHelp>
<button
    type="button"
    id="outside"
    style="position: fixed; inset-block-end: 0; inset-inline-end: 0">Outside</button
>
