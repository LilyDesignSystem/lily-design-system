<script lang="ts">
    // Tree navigation (tasks.md P70-T1): a handbook's sections as a WAI-ARIA tree inside a navigation landmark. One Tab
    // stop, the current page; arrows move, open and close; Enter or Space follows the item's link; type a letter to jump.
    // e2e/tree-nav.spec.ts checks it in a real browser.
    import Header from "#lib/components/Header/Header.svelte";
    import BackLink from "#lib/components/BackLink/BackLink.svelte";
    import TreeNav from "#lib/components/TreeNav/TreeNav.svelte";
    import TreeList from "#lib/components/TreeList/TreeList.svelte";
    import TreeListItem from "#lib/components/TreeListItem/TreeListItem.svelte";
    import TreeLink from "#lib/components/TreeLink/TreeLink.svelte";

    type Page = { id: string; label: string; children?: Page[] };

    // To add a page, add one entry; a page with children is a branch.
    const pages: Page[] = [
        {
            id: "getting-started",
            label: "Getting started",
            children: [
                { id: "registering", label: "Registering" },
                { id: "first-appointment", label: "Your first appointment" },
            ],
        },
        {
            id: "clinics",
            label: "Clinics",
            children: [
                {
                    id: "physiotherapy",
                    label: "Physiotherapy",
                    children: [
                        { id: "referrals", label: "Referrals" },
                        { id: "exercises", label: "Exercises at home" },
                    ],
                },
                { id: "dietetics", label: "Dietetics" },
            ],
        },
        { id: "accessibility", label: "Accessibility" },
        { id: "contact-us", label: "Contact us" },
    ];

    function find(list: Page[], id: string, trail: Page[] = []): Page[] | undefined {
        for (const p of list) {
            if (p.id === id) return [...trail, p];
            const found = p.children && find(p.children, id, [...trail, p]);
            if (found) return found;
        }
    }

    let current = $state("first-appointment");
    // The branches on the way to the current page start open; the rest start closed.
    const open: Record<string, boolean> = $state(
        Object.fromEntries((find(pages, "first-appointment") ?? []).map((p) => [p.id, true])),
    );
    const trail = $derived(find(pages, current) ?? []);

    // Each item is named by its own link (aria-labelledby), not by the pages nested inside it.
    // Enter or Space on an item clicks it (TreeList); a click on the item itself follows its own link.
    function follow(event: MouseEvent) {
        const item = event.currentTarget as HTMLElement;
        if (event.target === item) item.querySelector<HTMLElement>(":scope > .tree-link")?.click();
    }
</script>

<svelte:head>
    <title>Tree navigation — Lily Design System</title>
</svelte:head>

{#snippet branch(list: Page[])}
    {#each list as p (p.id)}
        <TreeListItem
            aria-labelledby={`tree-nav-demo-${p.id}`}
            bind:expanded={
                () => (p.children ? (open[p.id] ?? false) : undefined), (v) => (open[p.id] = !!v)
            }
            tabindex={p.id === current ? 0 : -1}
            onclick={follow}
        >
            {#if p.children}
                <!-- A pointer affordance only: the keyboard opens a branch with the arrows, and aria-expanded says it. -->
                <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
                <span
                    class="tree-nav-demo-toggle"
                    onclick={(e) => {
                        e.stopPropagation();
                        open[p.id] = !open[p.id];
                    }}
                    aria-hidden="true"
                >
                    <svg
                        viewBox="0 0 16 16"
                        width="1rem"
                        height="1rem"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="1.6"
                        stroke-linecap="round"
                        stroke-linejoin="round"><path d="M6 3l5 5-5 5" /></svg
                    >
                </span>
            {/if}
            <!-- The item is the Tab stop, so its link is reached through the item, not by Tab. -->
            <TreeLink
                id={`tree-nav-demo-${p.id}`}
                href={`#${p.id}`}
                tabindex={-1}
                aria-current={p.id === current ? "page" : undefined}
                onclick={() => (current = p.id)}>{p.label}</TreeLink
            >
            {#if p.children}
                <ol
                    class="tree-list"
                    role="group"
                    hidden={!open[p.id]}
                >
                    {@render branch(p.children)}
                </ol>
            {/if}
        </TreeListItem>
    {/each}
{/snippet}

<Header label="Site header">
    <div class="page-wrapper">
        <h1>Tree navigation</h1>
    </div>
</Header>

<main class="page-wrapper">
    <BackLink href="/">Back to examples</BackLink>

    <p>
        A handbook's pages as a tree. Tab reaches the current page; the up and down arrows move
        between the pages shown, right opens a section and left closes it, and Enter follows the
        link.
    </p>

    <div class="tree-nav-demo">
        <TreeNav label="Handbook">
            <TreeList label="Handbook pages">
                {@render branch(pages)}
            </TreeList>
        </TreeNav>

        <section
            class="tree-nav-demo-content"
            aria-labelledby="tree-nav-demo-heading"
        >
            <h2 id="tree-nav-demo-heading">{trail.at(-1)?.label}</h2>
            <p>In: {trail.map((p) => p.label).join(" › ")}</p>
            <p>The page would be here.</p>
        </section>
    </div>
</main>

<style>
    /* The breakpoint is the application's. Narrow first: the tree above the page. */
    .tree-nav-demo {
        display: grid;
        gap: 1.5rem;
    }

    @media (min-width: 48rem) {
        .tree-nav-demo {
            grid-template-columns: minmax(12rem, 18rem) minmax(0, 1fr);
            align-items: start;
        }
    }

    .tree-nav-demo :global([role="treeitem"]) {
        display: block;
        padding-block: 0.25rem;
    }

    /* Leaves line up with branch labels, past the toggle's width. */
    .tree-nav-demo :global([role="treeitem"]:not([aria-expanded]) > .tree-link) {
        margin-inline-start: 1.5rem;
    }

    .tree-nav-demo :global(.tree-link) {
        display: inline-block;
        min-block-size: 1.5rem;
    }

    .tree-nav-demo :global(.tree-link[aria-current="page"]) {
        font-weight: bold;
    }

    .tree-nav-demo-toggle {
        display: inline-flex;
        inline-size: 1.5rem;
        block-size: 1.5rem;
        align-items: center;
        justify-content: center;
        cursor: pointer;
    }

    .tree-nav-demo-toggle svg {
        transition: rotate 0.15s;
    }

    .tree-nav-demo :global([aria-expanded="true"] > .tree-nav-demo-toggle svg) {
        rotate: 90deg;
    }

    .tree-nav-demo :global(:dir(rtl) .tree-nav-demo-toggle svg) {
        scale: -1 1;
    }

    @media (prefers-reduced-motion: reduce) {
        .tree-nav-demo-toggle svg {
            transition: none;
        }
    }
</style>
