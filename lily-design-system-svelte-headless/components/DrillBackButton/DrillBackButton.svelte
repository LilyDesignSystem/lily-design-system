<script lang="ts">
    // DrillBackButton component
    //
    // Goes one level up, and returns focus to the button that opened the level. Hidden in the top level.

    import type { Snippet } from "svelte";

    let {
        class: className = "",
        label = undefined,
        children,
        ...restProps
    }: {
        class?: string;
        /** Accessible name, when the visible words do not say where it goes. */
        label?: string;
        children: Snippet;
        [key: string]: unknown;
    } = $props();
</script>

<!-- DrillBackButton.svelte -->
<button
    type="button"
    class={`drill-back-button ${className}`}
    aria-label={label}
    {...restProps}
>
    {@render children?.()}
</button>
