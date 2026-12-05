<script
    module
    lang="ts"
>
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import DrillButton from "./DrillButton.svelte";
    const { Story } = defineMeta({
        title: "Headless/DrillButton",
        component: DrillButton,
    });
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
>
    <DrillButton>Electronics</DrillButton>
</Story>
