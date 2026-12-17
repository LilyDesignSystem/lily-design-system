<script lang="ts">
    let { data } = $props();
</script>

<svelte:head>
    <title>Licenses — Lily Design System</title>
    <meta
        name="description"
        content="Lily Design System is free open source software under any of eight licenses, at your option: the list, the SPDX expression and the full text of each license."
    />
</svelte:head>

<section class="page-intro">
    <h1>Licenses</h1>
    <p class="page-intro-tagline">
        Lily is offered under any one of eight licenses, at your option. Rendered from the
        repository's
        <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/LICENSE.md"
            >LICENSE.md</a
        >
        and
        <a href="https://github.com/LilyDesignSystem/lily-design-system/tree/main/LICENSES"
            >LICENSES/</a
        >
        at build time. This is not legal advice.
    </p>
</section>

<section class="prose doc-render licenses-summary">
    {@html data.summary}
</section>

<section
    class="prose doc-render licenses-texts"
    aria-labelledby="full-license-texts"
>
    <h2 id="full-license-texts">Full license texts</h2>
    <ul>
        {#each data.licenses as license (license.id)}
            <li><a href="#{license.id}">Full text of the {license.title}</a></li>
        {/each}
    </ul>
    {#each data.licenses as license (license.id)}
        <section
            class="licenses-text"
            id={license.id}
            aria-labelledby="{license.id}-heading"
        >
            <h3 id="{license.id}-heading">{license.title}</h3>
            {@html license.about}
            <details>
                <summary>Full text of the {license.title}</summary>
                {@html license.text}
            </details>
        </section>
    {/each}
</section>
