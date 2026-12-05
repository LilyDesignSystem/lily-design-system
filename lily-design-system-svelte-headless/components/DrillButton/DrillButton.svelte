<script lang="ts">
    // DrillButton component
    //
    // Opens the DrillList in its row. DrillNav sets aria-expanded and aria-controls.

    import type { Snippet } from "svelte";

    let {
        class: className = "",
        children,
        ...restProps
    }: {
        class?: string;
        children: Snippet;
        [key: string]: unknown;
    } = $props();
</script>

<!-- DrillButton.svelte -->
<button
    type="button"
    class={`drill-button ${className}`}
    {...restProps}
>
    {@render children?.()}
</button>
