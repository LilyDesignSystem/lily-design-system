<script lang="ts">
    let { data } = $props();
</script>

<svelte:head>
    <title>Accessibility recipes — Lily Design System</title>
    <meta
        name="description"
        content="Short markup recipes for common accessibility tasks in a service built with Lily, each with how to check it and the WCAG 2.2 success criterion it serves."
    />
</svelte:head>

<section class="page-intro">
    <h1>Accessibility recipes</h1>
    <p class="page-intro-tagline">
        Short recipes for the accessibility tasks your page supplies, each with how to check it.
        Rendered from the repository's
        <a
            href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/docs/accessibility-recipes/index.md"
            >docs/accessibility-recipes/index.md</a
        >.
    </p>
</section>

<section class="prose doc-render">
    {@html data.html}
</section>
