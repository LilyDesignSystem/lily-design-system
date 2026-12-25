<script lang="ts">
    import { LILY_COMPONENTS, PURPOSE_LABEL, type LilyComponent } from "#lib/components.js";
    import { LILY_FRAMEWORKS } from "#lib/frameworks.js";
    import { page } from "$app/state";
    import HELPERS from "#lib/helpers.json";

    let query = $state("");
    let purpose = $state("");

    const purposeOptions = Object.entries(PURPOSE_LABEL).map(([id, label]) => ({
        id,
        label,
        count: LILY_COMPONENTS.filter((c) => c.purpose === id).length,
    }));

    // The header search picker navigates here with `?<text>`; seed and follow the filter from it.
    $effect(() => {
        // The whole query is one search term, even if it contains an ampersand.
        // URLSearchParams also tolerates incomplete escapes in a pasted link.
        const term = page.url.search.slice(1).replaceAll("&", "%26");
        query = new URLSearchParams("q=" + term).get("q")!;
    });

    // The card image of a component (bin/generate-component-images): abstract and wordless, so it is decoration beside
    // the component's name and takes an empty alt.
    const image = (slug: string) => `/assets/images/components/${slug}/${slug}@600x400.svg`;

    const matches: LilyComponent[] = $derived.by(() => {
        const q = query.trim().toLowerCase();
        return LILY_COMPONENTS.filter(
            (c) =>
                (purpose === "" || c.purpose === purpose) &&
                (!q ||
                    c.name.includes(q) ||
                    c.pascal.toLowerCase().includes(q) ||
                    c.description.toLowerCase().includes(q)),
        );
    });
    // The national identifiers share one image and are many, so they follow the core components in their own list.
    const core = $derived(matches.filter((c) => c.category !== "national"));
    const national = $derived(matches.filter((c) => c.category === "national"));
    // The helper packages (pickers, grid-like helpers, editors) are not catalog components, but people search for them
    // here, so the same query finds them (bin/generate-site-helpers). They have no purpose, so a purpose filter hides them.
    const helpers = $derived.by(() => {
        const q = query.trim().toLowerCase();
        if (purpose !== "") return [];
        return HELPERS.filter(
            (h) =>
                !q ||
                h.slug.includes(q) ||
                h.package.includes(q) ||
                h.description.toLowerCase().includes(q),
        );
    });
</script>

{#snippet cards(components: LilyComponent[], label: string)}
    <ul
        class="component-list component-card-grid"
        aria-label={label}
    >
        {#each components as component (component.name)}
            <li class="component-list-item component-card">
                <a
                    class="component-list-item-link"
                    href="/components/{component.name}/"
                >
                    <img
                        class="component-card-image"
                        src={image(component.name)}
                        alt=""
                        width="600"
                        height="400"
                        loading={component === LILY_COMPONENTS[0] ? "eager" : "lazy"}
                        fetchpriority={component === LILY_COMPONENTS[0] ? "high" : undefined}
                        decoding="async"
                    />
                    <span class="component-list-item-name">{component.name}</span>
                </a>
                <span class="component-list-item-description">{component.description}</span>
            </li>
        {/each}
    </ul>
{/snippet}

<svelte:head>
    <title>Components — Lily Design System</title>
    <meta
        name="description"
        content="Browse all components in the Lily Design System. Search by name or description to find what you need."
    />
</svelte:head>

<section class="page-intro compact-intro">
    <h1>All Lily components</h1>
    <p><a href="/components/choose/">Not sure which? Answer two questions.</a></p>
    <nav
        class="framework-nav"
        aria-label="Components by framework"
    >
        <ul>
            {#each LILY_FRAMEWORKS as framework (framework.id)}
                <li><a href="/{framework.id}/components/">{framework.label}</a></li>
            {/each}
        </ul>
    </nav>
</section>

<section class="section">
    <select
        id="component-purpose"
        class="component-purpose"
        aria-label="Purpose"
        bind:value={purpose}
    >
        <option value="">All purposes ({LILY_COMPONENTS.length})</option>
        {#each purposeOptions as opt (opt.id)}
            <option value={opt.id}>{opt.label} ({opt.count})</option>
        {/each}
    </select>

    <label
        for="component-search"
        style="display: block; font-weight: 600; margin: 1rem 0 0.5rem;"
    >
        Search components
    </label>
    <input
        id="component-search"
        class="component-search"
        type="search"
        placeholder="Try: button, input, list, table, accordion…"
        autocomplete="off"
        bind:value={query}
    />

    {@render cards(core, "Component list")}
    {#if national.length}
        <h2 class="component-card-heading">National identifiers</h2>
        {@render cards(national, "National identifier list")}
    {/if}
    {#if helpers.length}
        <h2 class="component-card-heading">Helper packages</h2>
        <ul
            class="component-list helper-list"
            aria-label="Helper package list"
        >
            {#each helpers as helper (helper.slug)}
                <li class="component-list-item">
                    <a
                        class="component-list-item-link"
                        href={helper.page}
                        ><span class="component-list-item-name">{helper.slug}</span></a
                    >
                    <code>{helper.package}</code>
                    <span class="component-list-item-description">{helper.description}</span>
                </li>
            {/each}
        </ul>
    {/if}
</section>
