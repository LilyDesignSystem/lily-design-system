<script lang="ts">
    // Rail navigation (tasks.md P67-T5): one destination list shown as an expanded sidebar, folded to icons, and on a
    // narrow screen inside a Drawer. The application keeps the data, the breakpoint, the search and the open state; the
    // rail keeps each link's name, revealed label and focus. e2e/rail-navigation.spec.ts checks it in real browsers.
    import { tick } from "svelte";
    import Header from "#lib/components/Header/Header.svelte";
    import BackLink from "#lib/components/BackLink/BackLink.svelte";
    import Button from "#lib/components/Button/Button.svelte";
    import Drawer from "#lib/components/Drawer/Drawer.svelte";
    import IconButton from "#lib/components/IconButton/IconButton.svelte";
    import RailLink from "#lib/components/RailLink/RailLink.svelte";
    import RailNav from "#lib/components/RailNav/RailNav.svelte";
    import SearchInput from "#lib/components/SearchInput/SearchInput.svelte";
    import Tooltip from "#lib/components/Tooltip/Tooltip.svelte";

    // To add a destination, add one entry: it appears in all three layouts.
    const destinations: {
        href: string;
        label: string;
        icon?: string;
        initials?: string;
        current?: boolean;
    }[] = [
        {
            href: "#roadmaps",
            label: "Roadmaps",
            icon: "M2 4l4-2 4 2 4-2v10l-4 2-4-2-4 2z",
            current: true,
        },
        { href: "#releases", label: "Releases", icon: "M8 2v8M5 7l3 3 3-3M3 13h10" },
        { href: "#feedback", label: "Feedback", icon: "M2 3h12v8H7l-3 3v-3H2z" },
        { href: "#team-settings", label: "Team settings", initials: "TS" },
    ];

    let expanded = $state(true);
    let drawerOpen = $state(false);
    let query = $state("");

    const matching = $derived(
        destinations.filter((d) => d.label.toLocaleLowerCase().includes(query.toLocaleLowerCase())),
    );

    // One action: expand the rail, then put the caret in the field it now shows.
    async function search() {
        expanded = true;
        await tick();
        document.getElementById("sidebar-search")?.focus();
    }

    function follow(event: unknown) {
        // A link opened in a new tab or window leaves the drawer as it is.
        const { metaKey, ctrlKey, shiftKey } = event as MouseEvent;
        if (!metaKey && !ctrlKey && !shiftKey) drawerOpen = false;
    }
</script>

<svelte:head>
    <title>Rail navigation — Lily Design System</title>
</svelte:head>

{#snippet drawing(path: string)}
    <svg
        viewBox="0 0 16 16"
        width="1.25rem"
        height="1.25rem"
        fill="none"
        stroke="currentColor"
        stroke-width="1.6"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
    >
        <path d={path} />
    </svg>
{/snippet}

<!-- The one destination list: the sidebar and the drawer both render it. -->
{#snippet links(list: typeof destinations)}
    <ul>
        {#each list as destination (destination.href)}
            <li>
                {#if destination.icon}
                    <RailLink
                        href={destination.href}
                        label={destination.label}
                        current={destination.current}
                        onclick={follow}
                    >
                        {#snippet icon()}{@render drawing(destination.icon!)}{/snippet}
                    </RailLink>
                {:else}
                    <RailLink
                        href={destination.href}
                        label={destination.label}
                        initials={destination.initials}
                        current={destination.current}
                        onclick={follow}
                    />
                {/if}
            </li>
        {/each}
    </ul>
{/snippet}

<Header label="Site header">
    <div class="page-wrapper">
        <h1>Rail navigation</h1>
    </div>
</Header>

<main class="page-wrapper">
    <BackLink href="/">Back to examples</BackLink>

    <p>
        One list of destinations. On a wide screen it is a sidebar that folds to icons; folded, an
        icon shows its label on hover or keyboard focus. On a narrow screen the same list opens in a
        drawer.
    </p>

    <div class="rail-demo-menu">
        <Button onclick={() => (drawerOpen = true)}>Menu</Button>
    </div>

    <div class="rail-demo">
        <div class="rail-demo-sidebar">
            <RailNav
                label="Product"
                expandLabel="Expand navigation"
                collapseLabel="Collapse navigation"
                bind:expanded
            >
                {#if expanded}
                    <label
                        class="label"
                        for="sidebar-search">Search destinations</label
                    >
                    <SearchInput
                        label="Search destinations"
                        id="sidebar-search"
                        bind:value={query}
                    />
                {:else}
                    <IconButton
                        label="Search destinations"
                        id="sidebar-search-button"
                        onclick={search}
                    >
                        {@render drawing("M7 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM11 11l3 3")}
                    </IconButton>
                    <!-- The button is already named; the tooltip is for sighted users only. -->
                    <Tooltip
                        label="Search destinations"
                        triggerId="sidebar-search-button"
                        aria-hidden="true"
                    />
                {/if}
                <!-- Folded, there is no field to read the filter from, so every destination shows. -->
                {@render links(expanded ? matching : destinations)}
            </RailNav>
        </div>

        <div class="rail-demo-content">
            {#each destinations as destination (destination.href)}
                <section id={destination.href.slice(1)}>
                    <h2>{destination.label}</h2>
                    <p>The {destination.label.toLocaleLowerCase()} page would be here.</p>
                </section>
            {/each}
        </div>
    </div>

    <Drawer
        label="Menu"
        bind:open={drawerOpen}
    >
        <Button onclick={() => (drawerOpen = false)}>Close</Button>
        <RailNav
            label="Product"
            collapsible={false}
        >
            <label
                class="label"
                for="drawer-search">Search destinations</label
            >
            <SearchInput
                label="Search destinations"
                id="drawer-search"
                bind:value={query}
            />
            {@render links(matching)}
        </RailNav>
    </Drawer>
</main>

<style>
    /* The breakpoint is the application's. Narrow first: a menu button, no sidebar. */
    .rail-demo-sidebar {
        display: none;
    }

    .rail-demo-content {
        min-inline-size: 0;
    }

    @media (min-width: 48rem) {
        .rail-demo-menu {
            display: none;
        }

        .rail-demo {
            display: flex;
            align-items: flex-start;
            gap: 1.5rem;
        }

        .rail-demo-sidebar {
            display: block;
            flex: 0 0 auto;
        }
    }
</style>
