<script
    module
    lang="ts"
>
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import DrillListItem from "./DrillListItem.svelte";
    const { Story } = defineMeta({
        title: "Headless/DrillListItem",
        component: DrillListItem,
    });
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
>
    <DrillListItem value="electronics"><a href="#cameras">Cameras</a></DrillListItem>
</Story>
