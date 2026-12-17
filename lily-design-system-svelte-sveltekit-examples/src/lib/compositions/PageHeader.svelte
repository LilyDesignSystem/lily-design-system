<script lang="ts">
    // PageHeader: a composition, not a catalog component (tasks.md P96-T13, from the Roadmaps tracker's "Layouts for
    // administration screens"). Header, with named places for a heading, a summary, a primary action, secondary
    // actions and notices.
    //
    // - The heading is yours and native: an <h1> for the page, or SectionHeading (levels 2 to 6) for a part of it. The
    //   composition renders no heading of its own, so a page has exactly the one heading it writes.
    // - Source order is heading, summary, primary, secondary, notices at every width. Narrow, the parts stack and the
    //   actions stretch; wider, the actions sit beside the heading and wrap (a container query in
    //   css/admin-layouts.css). Nothing is rendered twice or moved, so each action is one tab stop at every width.
    // - Every word comes from the caller; the optional label names the header (aria-label) when a page has several.
    import type { Snippet } from "svelte";
    import Header from "#lib/components/Header/Header.svelte";
    import "#lib/css/admin-layouts.css";

    let {
        class: className = "",
        label = undefined,
        heading,
        summary = undefined,
        primary = undefined,
        secondary = undefined,
        notices = undefined,
        ...restProps
    }: {
        class?: string;
        /** An accessible name for the header, when a page has more than one. */
        label?: string;
        /** The page's heading: a native <h1>, or SectionHeading for a subsection. */
        heading: Snippet;
        /** A line or two about the page, below the heading. */
        summary?: Snippet;
        /** The one main action. */
        primary?: Snippet;
        /** The other actions, in the order they are read. */
        secondary?: Snippet;
        /** Notices about the whole page, such as "Not published". */
        notices?: Snippet;
        [key: string]: unknown;
    } = $props();
</script>

<Header
    class={["page-header", className]}
    {label}
    {...restProps}
>
    <div class="header-layout">
        <div class="header-text">
            {@render heading()}
            {#if summary}
                <div class="header-summary">{@render summary()}</div>
            {/if}
        </div>
        {#if primary || secondary}
            <div class="header-actions">
                {#if primary}
                    <div class="header-primary">{@render primary()}</div>
                {/if}
                {#if secondary}
                    <div class="header-secondary">{@render secondary()}</div>
                {/if}
            </div>
        {/if}
        {#if notices}
            <div class="header-notices">{@render notices()}</div>
        {/if}
    </div>
</Header>
