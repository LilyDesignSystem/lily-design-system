<script lang="ts">
    // A popover with a no-script trigger and a control outside it.
    import Popover from "../components/Popover/Popover.svelte";

    let open = $state(false);
</script>

<button
    type="button"
    id="trigger"
    command="toggle-popover"
    commandfor="info">Toggle</button
>
<button
    type="button"
    id="outside"
    style="position: fixed; inset-block-end: 0; inset-inline-end: 0">Outside</button
>
<button
    type="button"
    id="script-open"
    onclick={() => (open = true)}>Open by script</button
>
<output id="state">{open ? "open" : "closed"}</output>
<Popover
    id="info"
    label="Information"
    bind:open
>
    <button
        type="button"
        id="inside">Inside</button
    >
</Popover>
