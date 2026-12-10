<script lang="ts">
    // A dropdown menu with three items.
    import DropdownMenu from "../components/DropdownMenu/DropdownMenu.svelte";

    let open = $state(false);
</script>

<output id="state">{open ? "open" : "closed"}</output>
<DropdownMenu
    label="Actions"
    bind:open
>
    <button
        type="button"
        role="menuitem"
        tabindex="-1">Edit</button
    >
    <button
        type="button"
        role="menuitem"
        tabindex="-1">Copy</button
    >
    <button
        type="button"
        role="menuitem"
        tabindex="-1">Delete</button
    >
</DropdownMenu>
