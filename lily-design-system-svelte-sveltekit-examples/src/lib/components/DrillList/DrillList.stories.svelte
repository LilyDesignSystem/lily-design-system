<script
    module
    lang="ts"
>
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import DrillList from "./DrillList.svelte";
    const { Story } = defineMeta({
        title: "Headless/DrillList",
        component: DrillList,
    });
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
>
    <DrillList label="Electronics"><li>Cameras</li></DrillList>
</Story>
