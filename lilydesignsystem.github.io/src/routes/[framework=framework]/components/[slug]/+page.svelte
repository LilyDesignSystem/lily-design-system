<script lang="ts">
    import PackageManagerTabs from "#lib/PackageManagerTabs.svelte";

    let { data } = $props();

    const framework = $derived(data.framework);
    const component = $derived(data.component);
    const packageName = $derived(
        component.national ? framework.identifiersPackage : framework.package,
    );
    const image = $derived(`/assets/images/components/${data.slug}/${data.slug}@600x400.svg`);
    // HTML and Alpine ship markup to copy, not a module to import.
    const copied = $derived(framework.id === "html" || framework.id === "alpine");
</script>

<svelte:head>
    <title>{component.name} for {framework.label} — Lily Design System</title>
    <meta
        name="description"
        content="{component.name} in {framework.label}: {component.description}. Install, import, usage, source and tests."
    />
</svelte:head>

<section class="page-intro compact-intro">
    <nav aria-label="Breadcrumb">
        <ol class="framework-breadcrumb">
            <li><a href="/{framework.id}/components/">{framework.label} components</a></li>
            <li aria-current="page">{component.name}</li>
        </ol>
    </nav>
    <h1>{component.name} <span class="framework-name">for {framework.label}</span></h1>
    <p>{component.description}</p>
</section>

<section class="section framework-component">
    <img
        class="component-card-image framework-component-image"
        src={image}
        alt=""
        width="600"
        height="400"
        fetchpriority="high"
    />

    <h2>Install</h2>
    {#if framework.install}
        <p>{framework.installNote}</p>
        <!-- A code block scrolls sideways inside itself, so it must take keyboard focus (WCAG 2.1.1, 1.4.10). -->
        <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
        <pre
            tabindex="0"
            aria-label="Dependency"><code>{framework.install}</code></pre>
    {:else if framework.registry === "nuget"}
        <!-- A code block scrolls sideways inside itself, so it must take keyboard focus (WCAG 2.1.1, 1.4.10). -->
        <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
        <pre
            tabindex="0"
            aria-label="Install command"><code>dotnet add package {packageName}</code></pre>
    {:else}
        <PackageManagerTabs
            idPrefix="framework-install"
            packages={packageName}
        />
    {/if}

    {#if component.use}
        <h2>{copied ? "Copy" : "Import"}</h2>
        {#if copied}
            <p>
                The package is markup to copy, not a module to import. Once installed, this
                component's snippet is at:
            </p>
        {/if}
        <!-- A code block scrolls sideways inside itself, so it must take keyboard focus (WCAG 2.1.1, 1.4.10). -->
        <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
        <pre
            tabindex="0"
            aria-label={copied ? "Snippet path" : "Import statement"}><code>{component.use}</code
            ></pre>
        {#if component.tag}
            <p>The element is <code>&lt;{component.tag}&gt;</code>.</p>
        {/if}
        {#if component.platformName && component.platformName !== component.name}
            <p>In {framework.label} it is <code>{component.platformName}</code>.</p>
        {/if}
    {/if}

    {#if component.example}
        <h2>Example</h2>
        <p>{component.example.summary}</p>
        <!-- A code block scrolls sideways inside itself, so it must take keyboard focus (WCAG 2.1.1, 1.4.10). -->
        <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
        <pre
            tabindex="0"
            aria-label="{component.name} example"><code>{component.example.code}</code></pre>
    {/if}

    {#if data.html}
        <div class="framework-component-doc">
            <!-- The catalog's own Markdown page, rendered at build time from the repository. -->
            {@html data.html}
        </div>
    {:else if component.source}
        <h2>{copied ? "Markup" : "Source"}</h2>
        <p>
            {#if copied}
                Copy this markup into your page and replace the example text with your own.
            {:else}
                The {framework.label} catalog has no written page for this component yet, so here is the
                component itself. Its props, events and slots are in the code; its keyboard and ARIA contract
                is on the
                <a href="/components/{data.slug}/">catalog page</a>.
            {/if}
        </p>
        <!-- A code block scrolls sideways inside itself, so it must take keyboard focus (WCAG 2.1.1, 1.4.10). -->
        <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
        <pre
            tabindex="0"
            aria-label="{component.name} source"><code>{component.source}</code></pre>
    {/if}

    <h2>Contract and live example</h2>
    <p>
        The HTML element, class hooks, keyboard and ARIA behaviour are the same in every framework.
        They are on the catalog page, with a live example:
        <a href="/components/{data.slug}/">{data.slug}</a>.
    </p>

    <h2>Source and tests</h2>
    <ul>
        <li><a href={data.repository + component.impl}>Implementation</a></li>
        {#if component.test}<li><a href={data.repository + component.test}>Tests</a></li>{/if}
        {#if component.story}
            <li><a href={data.repository + component.story}>Storybook story</a></li>
        {/if}
        {#if data.docUrl}<li><a href={data.docUrl}>This page's Markdown</a></li>{/if}
    </ul>

    <nav
        class="framework-nav"
        aria-labelledby="other-frameworks-heading"
    >
        <h2 id="other-frameworks-heading">{component.name} in other frameworks</h2>
        <ul>
            {#each data.others as other (other.id)}
                <li>
                    <a
                        href="/{other.id}/components/{data.slug}/"
                        aria-current={other.id === framework.id ? "page" : undefined}
                        >{other.label}</a
                    >
                </li>
            {/each}
        </ul>
    </nav>
</section>
