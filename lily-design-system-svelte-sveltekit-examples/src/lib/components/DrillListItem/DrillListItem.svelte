<script lang="ts">
    // DrillListItem component
    //
    // One row of a DrillList: a link, a DrillBackButton, or a DrillButton followed by the DrillList it opens.

    import type { Snippet } from "svelte";

    let {
        class: className = "",
        value = undefined,
        children,
        ...restProps
    }: {
        class?: string;
        /** The row's name in DrillNav's path; a name is generated without one. */
        value?: string;
        children: Snippet;
        [key: string]: unknown;
    } = $props();
</script>

<!-- DrillListItem.svelte -->
<li
    class={`drill-list-item ${className}`}
    data-value={value}
    {...restProps}
>
    {@render children?.()}
</li>
