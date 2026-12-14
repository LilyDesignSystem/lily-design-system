<script lang="ts">
    import Header from "#lib/components/Header/Header.svelte";
    import Footer from "#lib/components/Footer/Footer.svelte";
    import BackLink from "#lib/components/BackLink/BackLink.svelte";
    import { components, CATEGORY_LABEL, PURPOSE_LABEL } from "#lib/data/components.js";
    import { suffixPatternOf, SUFFIX_LABEL, STANDALONE_ID } from "#lib/data/suffix-pattern.js";

    // Plan P6-T5: category + suffix-pattern filters alongside the
    // existing text search. Category comes from each component's own
    // registry entry (bin/generate-component-categories, sourced from
    // the canonical HTML tag in components/{slug}/AGENTS.md); suffix
    // pattern is derived client-side from the slug (src/lib/data/suffix-pattern.ts).
    // Both dropdowns only ever list ids actually present in the
    // catalog, so "All ..." plus real, populated options -- no dead
    // choices that would always return zero results.

    let search = $state("");
    let categoryFilter = $state("");
    let suffixFilter = $state("");
    let purposeFilter = $state("");

    const withSuffix = components.map((c) => ({ ...c, suffix: suffixPatternOf(c.slug) }));

    function countBy<T extends string>(items: { [k: string]: unknown }[], key: string) {
        const counts = new Map<string, number>();
        for (const item of items) {
            const id = item[key] as string;
            counts.set(id, (counts.get(id) ?? 0) + 1);
        }
        return counts;
    }

    const categoryCounts = countBy(withSuffix, "category");
    const suffixCounts = countBy(withSuffix, "suffix");
    const purposeCounts = countBy(withSuffix, "purpose");
    const purposeOptions = Object.entries(PURPOSE_LABEL)
        .filter(([id]) => purposeCounts.has(id))
        .map(([id, label]) => ({ id, label, count: purposeCounts.get(id) ?? 0 }));

    const categoryOptions = Object.entries(CATEGORY_LABEL)
        .filter(([id]) => categoryCounts.has(id))
        .map(([id, label]) => ({ id, label, count: categoryCounts.get(id) ?? 0 }))
        .sort((a, b) => b.count - a.count);

    const suffixOptions = Object.entries(SUFFIX_LABEL)
        .filter(([id]) => suffixCounts.has(id) && id !== STANDALONE_ID)
        .map(([id, label]) => ({ id, label, count: suffixCounts.get(id) ?? 0 }))
        .sort((a, b) => b.count - a.count)
        .concat(
            suffixCounts.has(STANDALONE_ID)
                ? [
                      {
                          id: STANDALONE_ID,
                          label: SUFFIX_LABEL[STANDALONE_ID],
                          count: suffixCounts.get(STANDALONE_ID) ?? 0,
                      },
                  ]
                : [],
        );

    let filtered = $derived(
        withSuffix.filter((c) => {
            const q = search.toLowerCase();
            const matchesSearch =
                q === "" ||
                c.name.toLowerCase().includes(q) ||
                c.slug.includes(q) ||
                c.description.toLowerCase().includes(q);
            const matchesCategory = categoryFilter === "" || c.category === categoryFilter;
            const matchesSuffix = suffixFilter === "" || c.suffix === suffixFilter;
            const matchesPurpose = purposeFilter === "" || c.purpose === purposeFilter;
            return matchesSearch && matchesCategory && matchesSuffix && matchesPurpose;
        }),
    );

    function resetFilters() {
        search = "";
        categoryFilter = "";
        suffixFilter = "";
        purposeFilter = "";
    }
</script>

<Header label="Site header">
    <div class="page-wrapper">
        <h1>Components</h1>
        <p>{components.length} headless components</p>
    </div>
</Header>

<main class="page-wrapper">
    <BackLink href="/">Back to examples</BackLink>

    <div class="field">
        <label
            class="label"
            for="search">Filter components</label
        >
        <input
            id="search"
            type="search"
            class="search-input"
            placeholder="Search components..."
            bind:value={search}
        />
    </div>

    <div class="field">
        <label
            class="label"
            for="category-filter">Category</label
        >
        <select
            id="category-filter"
            class="select"
            bind:value={categoryFilter}
        >
            <option value="">All categories ({components.length})</option>
            {#each categoryOptions as opt (opt.id)}
                <option value={opt.id}>{opt.label} ({opt.count})</option>
            {/each}
        </select>
    </div>

    <div class="field">
        <label
            class="label"
            for="purpose-filter">Purpose</label
        >
        <select
            id="purpose-filter"
            class="select"
            bind:value={purposeFilter}
        >
            <option value="">All purposes ({components.length})</option>
            {#each purposeOptions as opt (opt.id)}
                <option value={opt.id}>{opt.label} ({opt.count})</option>
            {/each}
        </select>
    </div>

    <div class="field">
        <label
            class="label"
            for="suffix-filter">Suffix pattern</label
        >
        <select
            id="suffix-filter"
            class="select"
            bind:value={suffixFilter}
        >
            <option value="">All suffix patterns ({components.length})</option>
            {#each suffixOptions as opt (opt.id)}
                <option value={opt.id}>{opt.label} ({opt.count})</option>
            {/each}
        </select>
    </div>

    {#if search || categoryFilter || suffixFilter || purposeFilter}
        <p>
            <button
                type="button"
                class="button"
                onclick={resetFilters}>Clear filters</button
            >
        </p>
    {/if}

    <p role="status">{filtered.length} of {components.length} components</p>

    <ul class="component-index-list">
        {#each filtered as component (component.slug)}
            <li class="component-index-list-item">
                <!-- Decoration: the link names the card (tasks.md P78-T5, spec/components#card-images). -->
                <img
                    class="component-index-list-item-image"
                    src="/assets/images/components/{component.slug}/{component.slug}@600x400.svg"
                    alt=""
                    width="600"
                    height="400"
                    loading="lazy"
                    decoding="async"
                />
                <a href="/components/{component.slug}">{component.name}</a>
                <span class="component-index-list-item-description">{component.description}</span>
            </li>
        {/each}
    </ul>
</main>

<Footer label="Site footer">
    <div class="page-wrapper">
        <p>
            Lily Design System — MIT or Apache-2.0 or OGL-UK-3.0 or CC-BY-SA-4.0 or GPL-2.0 or
            GPL-3.0
        </p>
    </div>
</Footer>

<style>
    /* Cards (tasks.md P78-T5): the image, the name as the link, the description. The link's ::after covers the
       card, so the whole card is one target while a screen reader hears only the name. */
    .component-index-list {
        list-style: none;
        padding: 0;
        margin: 0;
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(min(15rem, 100%), 1fr));
        gap: var(--nhs-space-3, 0.75rem);
    }

    .component-index-list-item {
        position: relative;
        display: flex;
        flex-direction: column;
        border: 1px solid var(--nhs-color-border, #d8dde0);
        overflow: hidden;
    }

    .component-index-list-item-image {
        display: block;
        inline-size: 100%;
        block-size: auto;
        aspect-ratio: 3 / 2;
        border-block-end: 1px solid var(--nhs-color-border, #d8dde0);
    }

    .component-index-list-item a {
        font-weight: 700;
        padding: var(--nhs-space-3, 0.75rem) var(--nhs-space-3, 0.75rem) 0;
    }

    .component-index-list-item a::after {
        content: "";
        position: absolute;
        inset: 0;
    }

    .component-index-list-item a:focus-visible {
        outline: none;
    }

    .component-index-list-item:has(a:focus-visible) {
        outline: 2px solid var(--lily-focus-ring, currentColor);
        outline-offset: 2px;
    }

    .component-index-list-item-description {
        color: var(--nhs-color-secondary, #4c6272);
        padding: 0.25rem var(--nhs-space-3, 0.75rem) var(--nhs-space-3, 0.75rem);
    }
</style>
