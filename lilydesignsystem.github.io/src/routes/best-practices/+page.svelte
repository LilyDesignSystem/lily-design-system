<script lang="ts">
    let { data } = $props();
</script>

<svelte:head>
    <title>Best practices — Lily Design System</title>
    <meta
        name="description"
        content="What to do, and not do, when you build a service with Lily: adopting it, markup and props, words and languages, styling, accessibility and testing."
    />
</svelte:head>

<section class="page-intro">
    <h1>Best practices</h1>
    <p class="page-intro-tagline">
        What to do, and not do, when you build a service with Lily. Rendered from the repository's
        <a
            href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/docs/best-practices/index.md"
            >docs/best-practices/index.md</a
        >.
    </p>
</section>

<section class="prose doc-render">
    {@html data.html}
</section>
