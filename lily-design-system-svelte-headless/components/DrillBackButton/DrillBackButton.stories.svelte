<script
    module
    lang="ts"
>
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import DrillBackButton from "./DrillBackButton.svelte";
    const { Story } = defineMeta({
        title: "Headless/DrillBackButton",
        component: DrillBackButton,
    });
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
>
    <DrillBackButton>All departments</DrillBackButton>
</Story>
