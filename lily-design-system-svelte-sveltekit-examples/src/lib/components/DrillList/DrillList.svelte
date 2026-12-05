<script lang="ts">
    // DrillList component
    //
    // One level of a DrillNav. DrillNav hides the levels that are not open.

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

<!-- DrillList.svelte -->
<ol
    class={`drill-list ${className}`}
    aria-label={label}
    {...restProps}
>
    {@render children?.()}
</ol>
