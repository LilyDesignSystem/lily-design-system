<script lang="ts">
    // recipes/rail-nav/scrolling-sidebar.html in Svelte (tasks.md P85-T12): more links than fit, every third in Welsh.
    import RailNav from "../components/RailNav/RailNav.svelte";
    import RailLink from "../components/RailLink/RailLink.svelte";

    const links = Array.from({ length: 30 }, (_, i) => i + 1);
</script>

<RailNav
    label="Main"
    expanded={false}
    collapsible={false}
>
    <ul>
        {#each links as n (n)}
            <li lang={n % 3 ? undefined : "cy"}>
                <RailLink
                    href="#link-{n}"
                    label={n % 3 ? `Roadmap ${n}` : `Gwasanaeth ${n}`}
                    initials={String(n)}
                />
            </li>
        {/each}
    </ul>
</RailNav>
<!-- Away from the rail, so a pointer left here is on no link. -->
<button
    type="button"
    style="position: fixed; inset-block-end: 0; inset-inline-end: 0">Elsewhere</button
>
