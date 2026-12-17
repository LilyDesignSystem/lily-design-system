<script
    lang="ts"
    module
>
    /** One named change, in the caller's order and words. */
    export type NamedChange = {
        id: string;
        /** What changed: an item's title, a field, a section. */
        name: string;
        /** The language of the name, when it is not the page's. */
        lang?: string;
        /** What happened to it, in the caller's words: "Added", "Removed", "Moved from 3rd to 1st". */
        change: string;
        /** For the consumer's CSS, never the only sign: the change text says it. */
        kind: "added" | "removed" | "moved" | "changed";
        /** An optional action for this change only, such as a link back to it. */
        action?: { label: string; href: string };
    };
</script>

<script lang="ts">
    // ChangeSummary: a composition, not a catalog component (tasks.md P96-T18, from the Roadmaps tracker's "SummaryList and
    // ChangeSummary"). A list of named changes for a publication review, beside SummaryList, which is for terms and values
    // that belong together (an invitation's organisation, role and expiry).
    //
    // - An ordered list (<ol>): the caller's order is the page order, and a screen reader says how many changes there are.
    // - Each line names the thing, then says what happened to it, as text: an addition, a removal and a reorder read as
    //   words, never as colour alone (data-change is for decoration).
    // - An action belongs to its line: it sits inside the <li>, and its accessible name ends with the thing it acts on
    //   (the visible label, then the name in a ScreenReaderSpan), so a list of links reads "Review Cardiac care".
    // - Shares the label, value and action styles with SummaryList (review-and-lists.css).
    // - The order, the translated names and what each change means are the caller's (Roadmaps' changedParts).
    import "#lib/css/review-and-lists.css";
    import ScreenReaderSpan from "#lib/components/ScreenReaderSpan/ScreenReaderSpan.svelte";

    let {
        label,
        changes,
    }: {
        /** Names the list. */
        label: string;
        changes: NamedChange[];
    } = $props();
</script>

<ol
    class="change-summary"
    aria-label={label}
>
    {#each changes as change (change.id)}
        <li
            class="change-summary-item"
            data-change={change.kind}
        >
            <span
                class="change-summary-name"
                lang={change.lang}>{change.name}</span
            >
            <span class="change-summary-change">{change.change}</span>
            {#if change.action}
                <a
                    class="change-summary-action"
                    href={change.action.href}
                    >{change.action.label}<ScreenReaderSpan
                        >{"\u00a0"}<span lang={change.lang}>{change.name}</span></ScreenReaderSpan
                    ></a
                >
            {/if}
        </li>
    {/each}
</ol>
