<script lang="ts">
    // NestList component
    //
    // One level of a NestNav. NestNav hides the levels that are not open.

    import type { Snippet } from "svelte";

    let {
        class: className = "",
        label = undefined,
        children,
        ...restProps
    }: {
        class?: string;
        /** Accessible name of this level. */
        label?: string;
        children: Snippet;
        [key: string]: unknown;
    } = $props();
</script>

<!-- NestList.svelte -->
<ol
    class={`nest-list ${className}`}
    aria-label={label}
    {...restProps}
>
    {@render children?.()}
</ol>
