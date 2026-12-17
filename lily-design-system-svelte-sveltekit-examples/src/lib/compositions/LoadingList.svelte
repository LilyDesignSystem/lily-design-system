<script
    lang="ts"
    generics="T extends { id: string }"
>
    // LoadingList: a composition, not a catalog component (tasks.md P96-T25, from the Roadmaps tracker's "Lists and
    // loading"). Skeleton placeholders while a list loads, EmptyState when it has nothing, the items when it has some, and
    // one status message for the whole list.
    //
    // - One live region for the list, kept in the DOM in every state, so each change of state is said once: the caller's
    //   loadingText, then its readyText(count) or emptyText. Nothing else in the list is live.
    // - No aria-busy on the list: a live region inside a busy one is held back by some screen readers until it ends.
    // - The placeholders are aria-hidden (Skeleton is too), so a screen reader hears the status, not a list of blanks.
    // - The caller keeps control: the number of placeholders, the column count (data-columns, read by the consumer's CSS)
    //   and the empty state's heading, text and action (the empty snippet). Placeholders and items share one grid, so the
    //   loaded list lands where its placeholders were.
    // - Roadmaps-side, not here: fetching, retrying and what a failure says.
    import "#lib/css/review-and-lists.css";
    import type { Snippet } from "svelte";
    import Skeleton from "#lib/components/Skeleton/Skeleton.svelte";
    import EmptyState from "#lib/components/EmptyState/EmptyState.svelte";
    import ScreenReaderSpan from "#lib/components/ScreenReaderSpan/ScreenReaderSpan.svelte";

    let {
        loading,
        items,
        label,
        loadingText,
        readyText = undefined,
        emptyText,
        placeholders = 6,
        columns = 3,
        shapes = ["stripe", "title", "meta", "line"],
        item,
        empty,
    }: {
        /** Whether the list is still loading. */
        loading: boolean;
        items: T[];
        /** Names the loaded list. */
        label: string;
        /** Said once when loading starts. */
        loadingText: string;
        /** Said once when items arrive, in the caller's words and plural forms; nothing is said without it. */
        readyText?: (count: number) => string;
        /** Said once when the list turns out to be empty (the empty state itself is not live). */
        emptyText: string;
        /** How many placeholders to show while loading. */
        placeholders?: number;
        /** The column count for the consumer's CSS (data-columns). */
        columns?: number;
        /** One Skeleton per shape in each placeholder (data-shape), standing for the lines of an item. */
        shapes?: string[];
        /** One loaded item, inside its <li>. */
        item: Snippet<[T]>;
        /** The empty state's heading, text and action. */
        empty: Snippet;
    } = $props();

    const status = $derived(
        loading ? loadingText : items.length === 0 ? emptyText : (readyText?.(items.length) ?? ""),
    );
</script>

<div
    class="loading-list"
    data-state={loading ? "loading" : items.length === 0 ? "empty" : "ready"}
    data-columns={columns}
>
    <ScreenReaderSpan
        class="loading-list-status"
        role="status">{status}</ScreenReaderSpan
    >
    {#if loading}
        <ul
            class="loading-list-placeholders"
            aria-hidden="true"
        >
            {#each { length: placeholders }, index (index)}
                <li class="loading-list-placeholder">
                    {#each shapes as shape, i (i)}
                        <Skeleton data-shape={shape} />
                    {/each}
                </li>
            {/each}
        </ul>
    {:else if items.length === 0}
        <EmptyState>
            {@render empty()}
        </EmptyState>
    {:else}
        <ul
            class="loading-list-items"
            aria-label={label}
        >
            {#each items as entry (entry.id)}
                <li class="loading-list-item">{@render item(entry)}</li>
            {/each}
        </ul>
    {/if}
</div>
