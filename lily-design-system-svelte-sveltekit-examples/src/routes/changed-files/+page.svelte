<script lang="ts">
    // The files an agent reply changed (tasks.md P82-T5), the recipe recipes/document-list/changed-files.html made live.
    // Scripted content only. Each reply lists its files; each file's counts are text from this page's own template, given to
    // the link as its description, so they are read with the file and survive forced colours. The bar beside them is
    // decoration (aria-hidden). Each reply has one Undo, which undoes that reply only and says so once.
    // e2e/changed-files.spec.ts reads the counts with colours forced off.
    import { tick } from "svelte";
    import BackLink from "#lib/components/BackLink/BackLink.svelte";
    import Button from "#lib/components/Button/Button.svelte";
    import DocumentList from "#lib/components/DocumentList/DocumentList.svelte";
    import DocumentListItem from "#lib/components/DocumentListItem/DocumentListItem.svelte";

    type File = { path: string; added: number; removed: number };
    type Reply = { id: number; title: string; files: File[] };
    const REPLIES: Reply[] = [
        {
            id: 1,
            title: "Reply 1: add the budget totals",
            files: [
                { path: "src/budget.ts", added: 12, removed: 3 },
                { path: "README.md", added: 1, removed: 0 },
            ],
        },
        {
            id: 2,
            title: "Reply 2: rename the drafts folder",
            files: [{ path: "src/paths.ts", added: 2, removed: 2 }],
        },
    ];

    // The page's own words: the component library ships none (AGENTS/internationalization.md).
    const plural = new Intl.PluralRules("en-GB");
    const lines = (n: number) => `${n} ${plural.select(n) === "one" ? "line" : "lines"}`;
    const counts = (f: File) => `${lines(f.added)} added, ${f.removed} removed`;
    const fileCount = (n: number) => `${n} ${plural.select(n) === "one" ? "file" : "files"}`;

    const undone = $state<Record<number, boolean>>({});
    let outcome = $state("");

    async function undo(reply: Reply) {
        if (undone[reply.id]) return;
        undone[reply.id] = true;
        // The button goes away, so focus moves to the reply's heading rather than being lost to the page.
        await tick();
        document.getElementById(`reply-${reply.id}`)?.focus();
        outcome = `Undone: ${fileCount(reply.files.length)} from ${reply.title.split(":")[0]} restored.`;
    }
</script>

<svelte:head>
    <title>Files a reply changed — Lily SvelteKit examples</title>
</svelte:head>

<main class="page-wrapper">
    <BackLink href="/">Back to examples</BackLink>
    <h1>Files a reply changed</h1>
    <p>
        Two invented replies from an assistant, each with the files it changed. Nothing is changed
        or restored: the outcome is fixed text.
    </p>

    {#each REPLIES as reply (reply.id)}
        <section aria-labelledby={`reply-${reply.id}`}>
            <h2
                id={`reply-${reply.id}`}
                tabindex="-1"
            >
                {reply.title}
            </h2>
            <DocumentList label={`Files changed in ${reply.title.split(":")[0]}`}>
                {#each reply.files as f, i (f.path)}
                    <DocumentListItem>
                        <a
                            href={`/changed-files#reply-${reply.id}`}
                            aria-describedby={`counts-${reply.id}-${i}`}>{f.path}</a
                        >
                        <span
                            class="document-list-item-counts"
                            id={`counts-${reply.id}-${i}`}>{counts(f)}</span
                        >
                        <span
                            class="document-list-item-bar"
                            aria-hidden="true"
                            data-added={f.added}
                            data-removed={f.removed}
                            style:--added={f.added}
                            style:--removed={f.removed}
                        ></span>
                    </DocumentListItem>
                {/each}
            </DocumentList>
            {#if undone[reply.id]}
                <p>These changes were undone.</p>
            {:else}
                <Button
                    type="button"
                    onclick={() => undo(reply)}
                    aria-describedby={`reply-${reply.id}`}>Undo the changes from this reply</Button
                >
            {/if}
        </section>
    {/each}

    <p
        role="status"
        class="changed-files-outcome"
    >
        {outcome}
    </p>
</main>

<style>
    /* Decoration only: the counts are the text beside it. */
    .document-list-item-bar {
        display: inline-block;
        block-size: 0.5rem;
        inline-size: calc((var(--added) + var(--removed)) * 0.25rem);
        background: linear-gradient(
            to right,
            var(--color-success)
                calc(var(--added) / (var(--added) + var(--removed) + 0.0001) * 100%),
            var(--color-error) 0
        );
        margin-inline-start: 0.5rem;
    }
</style>
