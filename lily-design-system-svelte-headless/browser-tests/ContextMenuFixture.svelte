<script lang="ts">
    // A context menu opened by a right-click on a target (tasks.md P75-T1).
    import ContextMenu from "../components/ContextMenu/ContextMenu.svelte";

    let open = $state(false);
</script>

<button
    type="button"
    id="target"
    oncontextmenu={(event) => {
        event.preventDefault();
        open = true;
    }}>Record</button
>
<p id="outside">Outside</p>
<output id="state">{open ? "open" : "closed"}</output>
<ContextMenu
    label="Record actions"
    bind:open
>
    <div
        role="menuitem"
        tabindex="-1"
    >
        Open
    </div>
    <div
        role="menuitem"
        tabindex="-1"
    >
        Rename
    </div>
    <div
        role="menuitem"
        tabindex="-1"
    >
        Delete
    </div>
</ContextMenu>
