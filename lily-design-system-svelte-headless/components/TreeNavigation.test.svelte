<script lang="ts">
    import TreeList from "./TreeList/TreeList.svelte";
    import TreeMenu from "./TreeMenu/TreeMenu.svelte";
    import TreeListItem from "./TreeListItem/TreeListItem.svelte";

    let {
        menu = false,
        expanded = $bindable(true),
        unavailable = true,
        onactivate,
        onkeydown,
    }: {
        menu?: boolean;
        expanded?: boolean;
        unavailable?: boolean;
        onactivate?: (event: MouseEvent) => void;
        onkeydown?: (event: KeyboardEvent) => void;
    } = $props();
    const Tree = $derived(menu ? TreeMenu : TreeList);
</script>

<Tree
    label="Files"
    {onkeydown}
>
    <TreeListItem
        label="Projects"
        bind:expanded
    >
        Projects
        <ul
            role="group"
            hidden={!expanded}
        >
            <TreeListItem
                aria-disabled={unavailable}
                onclick={onactivate}>Draft</TreeListItem
            >
            <TreeListItem>Report</TreeListItem>
        </ul>
    </TreeListItem>
    <TreeListItem label="Archive">Archive <input aria-label="Rename" /></TreeListItem>
</Tree>
