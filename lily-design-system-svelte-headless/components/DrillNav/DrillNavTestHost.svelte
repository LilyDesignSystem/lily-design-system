<script lang="ts">
    import DrillNav from "./DrillNav.svelte";
    import DrillList from "../DrillList/DrillList.svelte";
    import DrillListItem from "../DrillListItem/DrillListItem.svelte";
    import DrillButton from "../DrillButton/DrillButton.svelte";
    import DrillBackButton from "../DrillBackButton/DrillBackButton.svelte";

    let { path = $bindable([]) }: { path?: string[] } = $props();
</script>

<DrillNav
    label="Departments"
    bind:path
>
    <DrillList>
        <DrillListItem><a href="/gift-cards">Gift cards</a></DrillListItem>
        <DrillListItem value="electronics">
            <DrillButton>Electronics</DrillButton>
            <DrillList label="Electronics">
                <DrillListItem><DrillBackButton>All departments</DrillBackButton></DrillListItem>
                <DrillListItem><a href="/electronics">All electronics</a></DrillListItem>
            </DrillList>
        </DrillListItem>
    </DrillList>
</DrillNav>
<output>{path.join("/")}</output>
