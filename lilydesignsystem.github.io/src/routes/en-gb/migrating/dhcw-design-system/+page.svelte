<script lang="ts">
    let { data } = $props();
</script>

<svelte:head>
    <title>Migrating from the DHCW Design System to Lily — Lily Design System</title>
    <meta
        name="description"
        content="Map each nhsw-* class of the DHCW (NHS Wales) Design System to its Lily component, theme variant or pattern."
    />
</svelte:head>

<section class="page-intro">
    <h1>Migrating from the DHCW Design System to Lily</h1>
    <p class="page-intro-tagline">
        Each <code>nhsw-*</code> class of the DHCW Design System, with its Lily equivalent. Rendered
        from the repository's
        <a
            href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/locales/en-gb/migrating/dhcw-design-system/index.md"
            >locales/en-gb/migrating/dhcw-design-system/index.md</a
        >.
    </p>
</section>

<section class="prose doc-render">
    {@html data.html}
</section>
