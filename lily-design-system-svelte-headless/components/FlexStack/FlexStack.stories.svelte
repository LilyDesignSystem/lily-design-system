<script
    module
    lang="ts"
>
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import FlexStack from "./FlexStack.svelte";

    const { Story } = defineMeta({
        title: "Headless/FlexStack",
        component: FlexStack,
    });
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    args={{ direction: "column", gap: "1rem" }}
>
    <span>One</span>
    <span>Two</span>
    <span>Three</span>
</Story>

<!-- No style attribute: the layout is in data-direction, data-gap, data-align and data-justify for the consumer's
     stylesheet, so the stack renders under a Content Security Policy without 'unsafe-inline' styles. Storybook ships
     no such stylesheet; recipes/grid/without-style-attribute.html has the CSS. -->
<Story
    name="Without style attribute"
    args={{ inlineStyle: false, direction: "row", gap: "sm", align: "center" }}
>
    <span>One</span>
    <span>Two</span>
    <span>Three</span>
</Story>
