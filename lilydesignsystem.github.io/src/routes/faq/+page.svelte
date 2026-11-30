<script lang="ts">
    let { data } = $props();
</script>

<svelte:head>
    <title>FAQ — Lily Design System</title>
    <meta
        name="description"
        content="Answers for people new to Lily: what it is, how to try and install it, how to style and translate it, whether it makes a service accessible, and where to get help."
    />
</svelte:head>

<section class="page-intro">
    <h1>Frequently asked questions</h1>
    <p class="page-intro-tagline">
        Rendered from the repository's
        <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/docs/faq/index.md"
            >docs/faq/index.md</a
        >
        at build time. For installation step by step, see
        <a href="/getting-started/">Getting started</a>; for troubleshooting and support,
        <a href="/help/">Help</a>.
    </p>
</section>

<section class="prose doc-render">
    {@html data.html}
</section>
