<script lang="ts">
    // A drawer and a sheet, each with an opener, a control behind and a popover inside (tasks.md P75-T1).
    import Drawer from "../components/Drawer/Drawer.svelte";
    import Sheet from "../components/Sheet/Sheet.svelte";
    import Popover from "../components/Popover/Popover.svelte";

    let drawer = $state(false);
    let sheet = $state(false);
</script>

<button
    type="button"
    id="open-drawer"
    onclick={() => (drawer = true)}>Open drawer</button
>
<button
    type="button"
    id="open-sheet"
    onclick={() => (sheet = true)}>Open sheet</button
>
<button
    type="button"
    id="behind">Behind</button
>
<output id="state">{drawer ? "drawer" : sheet ? "sheet" : "closed"}</output>
<Drawer
    label="Filters"
    bind:open={drawer}
>
    <button
        type="button"
        id="drawer-tip"
        command="toggle-popover"
        commandfor="drawer-info">Tip</button
    >
    <Popover
        id="drawer-info"
        label="Tip"
        ><button
            type="button"
            id="drawer-tip-inside">Inside</button
        ></Popover
    >
</Drawer>
<Sheet
    label="Details"
    bind:open={sheet}
>
    <button
        type="button"
        id="sheet-first">First</button
    >
</Sheet>
