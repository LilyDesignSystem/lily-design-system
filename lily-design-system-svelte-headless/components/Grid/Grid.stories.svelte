<script
    module
    lang="ts"
>
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import Grid from "./Grid.svelte";

    const { Story } = defineMeta({
        title: "Headless/Grid",
        component: Grid,
    });
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    args={{ columns: 3, gap: "1rem" }}
>
    <div>One</div>
    <div>Two</div>
    <div>Three</div>
</Story>

<!-- No style attribute: the layout is in data-columns and data-gap for the consumer's stylesheet, so the grid renders
     under a Content Security Policy without 'unsafe-inline' styles. Storybook ships no such stylesheet, so the items
     stack here; recipes/grid/without-style-attribute.html has the CSS. -->
<Story
    name="Without style attribute"
    args={{ inlineStyle: false, columns: "cards", gap: "md" }}
>
    <div>One</div>
    <div>Two</div>
    <div>Three</div>
</Story>
