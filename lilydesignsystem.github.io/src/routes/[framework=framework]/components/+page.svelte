<script lang="ts">
    import { LILY_FRAMEWORKS } from "#lib/frameworks.js";
    import PackageManagerTabs from "#lib/PackageManagerTabs.svelte";

    let { data } = $props();

    type Item = (typeof data.components)[number];

    let query = $state("");
    const image = (slug: string) => `/assets/images/components/${slug}/${slug}@600x400.svg`;
    const matches = $derived.by(() => {
        const q = query.trim().toLowerCase();
        return data.components.filter(
            (c) =>
                !q ||
                c.slug.includes(q) ||
                c.name.toLowerCase().includes(q) ||
                c.description.toLowerCase().includes(q),
        );
    });
    const core = $derived(matches.filter((c) => !c.national));
    const national = $derived(matches.filter((c) => c.national));
    const missing = $derived(
        LILY_FRAMEWORKS.find((framework) => framework.id === data.framework.id)?.missing ?? [],
    );
</script>

{#snippet cards(components: Item[], label: string)}
    <ul
        class="component-list component-card-grid"
        aria-label={label}
    >
        {#each components as component (component.slug)}
            <li class="component-list-item component-card">
                <a
                    class="component-list-item-link"
                    href="/{data.framework.id}/components/{component.slug}/"
                >
                    <img
                        class="component-card-image"
                        src={image(component.slug)}
                        alt=""
                        width="600"
                        height="400"
                        loading="lazy"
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
    <title>{data.framework.label} components — Lily Design System</title>
    <meta
        name="description"
        content="Every Lily Design System component for {data.framework
            .label}: how to install it, import it and use it, with its source and tests."
    />
</svelte:head>

<section class="page-intro compact-intro">
    <h1>{data.framework.label} components</h1>
    <p>
        {data.components.length} headless components for {data.framework.label}, in
        <code>{data.framework.package}</code>
        {data.framework.version}. No CSS and no default text: you supply both.
    </p>
    {#if data.framework.supports}
        <p>Works with {data.framework.supports}.</p>
    {/if}
</section>

<section class="section">
    <nav
        class="framework-nav"
        aria-label="Frameworks"
    >
        <ul>
            {#each LILY_FRAMEWORKS as framework (framework.id)}
                <li>
                    <a
                        href="/{framework.id}/components/"
                        aria-current={framework.id === data.framework.id ? "page" : undefined}
                        >{framework.label}</a
                    >
                </li>
            {/each}
            <li><a href="/components/">All frameworks</a></li>
        </ul>
    </nav>

    <h2>Install</h2>
    {#if data.framework.install}
        <p>{data.framework.installNote}</p>
        <!-- A code block scrolls sideways inside itself, so it must take keyboard focus (WCAG 2.1.1, 1.4.10). -->
        <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
        <pre
            tabindex="0"
            aria-label="Dependency"><code>{data.framework.install}</code></pre>
    {:else if data.framework.registry === "nuget"}
        <!-- A code block scrolls sideways inside itself, so it must take keyboard focus (WCAG 2.1.1, 1.4.10). -->
        <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
        <pre
            tabindex="0"
            aria-label="Install command"><code>dotnet add package {data.framework.package}</code
            ></pre>
    {:else}
        <PackageManagerTabs
            idPrefix="framework-install"
            packages={data.framework.package}
        />
    {/if}
    {#if data.framework.identifiersPackage !== data.framework.package}
        <p>
            The national identifiers are an add-on, <code>{data.framework.identifiersPackage}</code>
            {data.framework.identifiersVersion}.
        </p>
    {/if}
    {#if missing.length && data.framework.install}
        <p>
            {data.framework.label} has a first slice of the catalog. For many of the other {missing.length}
            components the platform has its own control; the
            <a
                href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/mobile/components-mobile.tsv"
                >mobile decisions</a
            > say which, and why.
        </p>
    {:else if missing.length}
        <p>
            {data.framework.label} leaves out {missing.length} catalog components that it cannot express,
            such as <code>{missing[0]}</code>. See the
            <a href="/components/">full catalog</a>.
        </p>
    {/if}

    <h2 id="framework-components-heading">Components</h2>
    <label
        for="framework-component-search"
        style="display: block; font-weight: 600; margin: 1rem 0 0.5rem;"
    >
        Search {data.framework.label} components
    </label>
    <input
        id="framework-component-search"
        class="component-search"
        type="search"
        autocomplete="off"
        bind:value={query}
    />
    {@render cards(core, "Component list")}
    {#if national.length}
        <h2 class="component-card-heading">National identifiers</h2>
        {@render cards(national, "National identifier list")}
    {/if}
</section>
