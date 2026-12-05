<script lang="ts">
    // DrillNav component
    //
    // A navigation that shows one level of a hierarchy at a time, with a way back. The levels are DrillList elements,
    // each nested inside the DrillListItem whose DrillButton opens it. The behaviour (which rows are hidden,
    // aria-expanded, focus) is the shared controller in ../drill-nav.ts, which works on the DOM, so every catalog
    // behaves alike. No Escape, history or routing: inside a modal Drawer, Escape closes the drawer.
    //
    // Props:
    //   class       — string, optional. CSS class name.
    //   label       — string, required. Accessible name of the navigation.
    //   path        — string[], default [], bindable. The open rows' values, top level first.
    //   children    — Snippet, required. The top-level DrillList.
    //   ...restProps — spread onto the <nav>.
    //
    // Keyboard: Tab / Shift+Tab through the level shown; Enter / Space on the buttons (native).

    import type { Snippet } from "svelte";
    import { warnMissingName } from "../dev-warning";
    import { drillController, type DrillController } from "../drill-nav";

    let {
        class: className = "",
        label,
        path = $bindable([]),
        children,
        ...restProps
    }: {
        class?: string;
        /** Accessible name of the navigation. */
        label: string;
        /** The values of the open rows, top level first. Bindable. */
        path?: string[];
        /** The top-level DrillList. */
        children: Snippet;
        [key: string]: unknown;
    } = $props();

    let nav: HTMLElement;
    let controller: DrillController;

    $effect(() =>
        warnMissingName("DrillNav", label, restProps["aria-label"], restProps["aria-labelledby"]),
    );
    $effect(() => {
        controller = drillController(nav, { onChange: (next) => (path = next) });
        return () => controller.destroy();
    });
    // After the effect above, which makes the controller.
    $effect(() => controller.update([...path]));
</script>

<!-- DrillNav.svelte -->
<nav
    bind:this={nav}
    class={`drill-nav ${className}`}
    aria-label={label}
    {...restProps}
>
    {@render children?.()}
</nav>
