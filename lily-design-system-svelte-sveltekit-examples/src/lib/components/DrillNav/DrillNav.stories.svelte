<script
    module
    lang="ts"
>
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import DrillNav from "./DrillNav.svelte";
    import Fixture from "./DrillNavTestHost.svelte";
    const { Story } = defineMeta({
        title: "Headless/DrillNav",
        component: DrillNav,
    });
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
>
    <Fixture />
</Story>
