<script lang="ts">
    // Expander component
    //
    // An expander that shows or hides additional content with a toggle button.
    // Similar to native <details>/<summary> but uses a <button> trigger with
    // aria-expanded and aria-controls for full control over behavior. Useful for
    // FAQ sections, collapsible panels, settings groups, and progressive disclosure.
    //
    // Props:
    //   className — string, optional. CSS class name.
    //   label — string, required. Button text and accessible name for both the button and content region.
    //   expanded — boolean, default false. Whether the content is visible; bindable.
    //   children — Snippet, required. Expandable content rendered when expanded is true.
    //   ...restProps — additional HTML attributes spread onto the outer <div> wrapper.
    //
    // Syntax:
    //   <Expander label="Show details" bind:expanded>Content</Expander>
    //
    // Examples:
    //   <!-- Basic expander -->
    //   <Expander label="Show details" bind:expanded>
    //     <p>Details here...</p>
    //   </Expander>
    //
    //   <!-- Advanced settings panel -->
    //   <Expander label="Advanced settings" bind:expanded={showAdvanced}>
    //     <form>...</form>
    //   </Expander>
    //
    // Keyboard:
    //   - Enter: toggles the expander open/closed (native button behavior)
    //   - Space: toggles the expander open/closed (native button behavior)
    //   - Tab: moves focus to/from the toggle button
    //
    // Accessibility:
    //   - aria-expanded on the button indicates whether content is visible
    //   - aria-controls references the ID of the expandable content region
    //   - role="region" on the content container identifies the expandable area
    //   - aria-label on the content region provides an accessible name
    //
    // Internationalization:
    //   - The label prop accepts any string; consumers provide localized text
    //
    // Claude rules:
    //   - Headless: no CSS, no styles — consumer provides all styling
    //   - Generates unique contentId via $props.id() for aria-controls/id link
    //   - Content removed from DOM when collapsed (not just hidden)
    //   - Uses $bindable() on expanded for two-way state binding
    //
    // References:
    //   - WAI-ARIA Disclosure Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/

    import type { SvelteHTMLElements } from "svelte/elements";
    import { warnMissingName } from "../dev-warning";
    import { untrack, type Snippet } from "svelte";

    let {
        class: className = "",
        label,
        expanded = $bindable(false),
        focusOnOpen = false,
        children,
        ...restProps
    }: {
        /** Button label / accessible name. */
        label: string;
        /** Whether the content is expanded. Bindable. */
        expanded?: boolean;
        /** On opening, move focus to the first control in the region (tasks.md P85-T7). */
        focusOnOpen?: boolean;
        /** Expandable content. */
        children: Snippet;
    } & Omit<
        SvelteHTMLElements["div"],
        "label" | "expanded" | "focusOnOpen" | "children"
    > = $props();

    $effect(() =>
        warnMissingName("Expander", label, restProps["aria-label"], restProps["aria-labelledby"]),
    );

    const uid = $props.id();
    const contentId = `expander-${uid}`;

    // Focus (tasks.md P85-T7, finding 9). Closing unmounts the region, so focus inside it would fall to the body: it
    // returns to the trigger instead. With focusOnOpen, opening moves focus to the region's first control. The first
    // render never moves focus.
    const FOCUSABLE =
        'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
    let trigger: HTMLButtonElement | undefined = $state();
    let region: HTMLDivElement | undefined = $state();
    let returnFocus = false;
    let wasExpanded = untrack(() => expanded);
    $effect.pre(() => {
        if (!expanded && region?.contains(document.activeElement)) returnFocus = true;
    });
    $effect(() => {
        const opened = expanded && !wasExpanded;
        wasExpanded = expanded;
        if (opened && focusOnOpen) region?.querySelector<HTMLElement>(FOCUSABLE)?.focus();
        if (!expanded && returnFocus) {
            returnFocus = false;
            trigger?.focus();
        }
    });
</script>

<div
    class={["expander", className]}
    {...restProps}
>
    <button
        type="button"
        aria-expanded={expanded}
        aria-controls={expanded ? contentId : undefined}
        bind:this={trigger}
        onclick={() => (expanded = !expanded)}
    >
        {label}
    </button>
    {#if expanded}
        <div
            id={contentId}
            bind:this={region}
            role="region"
            aria-label={label}
        >
            {@render children?.()}
        </div>
    {/if}
</div>
