<script lang="ts">
    // Lists and loading (tasks.md P96-T25, from the Roadmaps tracker's "Lists and loading"; Roadmaps' loading grid is the
    // case). Three parts:
    // - LoadingList: Skeleton placeholders in the caller's columns and count, EmptyState with the caller's action, the
    //   loaded cards, and one status message for the whole list.
    // - A single-link card (Card with wholeCardLink) beside an item whose actions keep their own targets.
    // - RecordTable: a table row and its narrow card, then the same with row actions and details that open (P85-T12).
    // e2e/lists-and-loading.spec.ts checks it.
    import Header from "#lib/components/Header/Header.svelte";
    import BackLink from "#lib/components/BackLink/BackLink.svelte";
    import Button from "#lib/components/Button/Button.svelte";
    import Card from "#lib/components/Card/Card.svelte";
    import CollectionList from "#lib/components/CollectionList/CollectionList.svelte";
    import CollectionListItem from "#lib/components/CollectionListItem/CollectionListItem.svelte";
    import RadioGroup from "#lib/components/RadioGroup/RadioGroup.svelte";
    import ScreenReaderSpan from "#lib/components/ScreenReaderSpan/ScreenReaderSpan.svelte";
    import LoadingList from "#lib/compositions/LoadingList.svelte";
    import RecordTable, {
        type RecordColumn,
        type RecordRow,
    } from "#lib/compositions/RecordTable.svelte";

    type Roadmap = { id: string; title: string; summary: string; updated: string };
    const roadmaps: Roadmap[] = [
        {
            id: "rm-101",
            title: "Cancer services",
            summary: "Faster diagnosis and treatment pathways.",
            updated: "Updated 3 December 2026",
        },
        {
            id: "rm-102",
            title: "Cardiac care",
            summary: "Heart failure clinics closer to home.",
            updated: "Updated 28 November 2026",
        },
        {
            id: "rm-107",
            title: "Eye care",
            summary: "Referrals from optometrists in one step.",
            updated: "Updated 12 November 2026",
        },
    ];

    // The page, not the composition, decides the state; a real app would set it from its own fetch.
    let shown = $state<"loading" | "ready" | "empty">("loading");
    const plural = new Intl.PluralRules("en");
    const readyText = (n: number) =>
        `${n} ${plural.select(n) === "one" ? "roadmap" : "roadmaps"} loaded.`;

    let acted = $state("");
    let expanded = $state<string[]>([]);
    const columns: RecordColumn[] = [
        { key: "title", label: "Roadmap" },
        { key: "lead", label: "Lead" },
        { key: "items", label: "Items" },
        { key: "updated", label: "Last updated" },
    ];
    const rows: RecordRow[] = [
        {
            id: "rm-101",
            href: "#rm-101",
            cells: {
                title: "Cancer services",
                lead: "Alys Morgan",
                items: "14",
                updated: "3 December 2026",
            },
        },
        {
            id: "rm-102",
            href: "#rm-102",
            cells: {
                title: "Cardiac care",
                lead: "Dewi Price",
                items: "9",
                updated: "28 November 2026",
            },
        },
    ];
</script>

<svelte:head>
    <title>Lists and loading — Lily Design System</title>
</svelte:head>

<Header label="Site header">
    <div class="page-wrapper">
        <h1>Lists and loading</h1>
    </div>
</Header>

<main class="page-wrapper">
    <BackLink href="/">Back to examples</BackLink>

    <h2>Roadmaps</h2>
    <RadioGroup>
        <legend>Show the list as</legend>
        <label
            ><input
                type="radio"
                name="shown"
                value="loading"
                bind:group={shown}
            /> Loading</label
        >
        <label
            ><input
                type="radio"
                name="shown"
                value="ready"
                bind:group={shown}
            /> Loaded</label
        >
        <label
            ><input
                type="radio"
                name="shown"
                value="empty"
                bind:group={shown}
            /> Empty</label
        >
    </RadioGroup>
    <LoadingList
        loading={shown === "loading"}
        items={shown === "empty" ? [] : roadmaps}
        label="Roadmaps"
        loadingText="Loading roadmaps."
        {readyText}
        emptyText="There are no roadmaps yet."
        placeholders={6}
        columns={3}
    >
        {#snippet item(roadmap)}
            <Card
                heading={roadmap.title}
                href="#{roadmap.id}"
                wholeCardLink
            >
                <p>{roadmap.summary}</p>
                <p>{roadmap.updated}</p>
            </Card>
        {/snippet}
        {#snippet empty()}
            <h3>There are no roadmaps yet</h3>
            <p>Roadmaps you create or are invited to appear here.</p>
            <Button onclick={() => (acted = "create")}>Create a roadmap</Button>
        {/snippet}
    </LoadingList>

    <h2>A single-link card beside an item with its own actions</h2>
    <p>
        The whole card is one link. The item's title is a link too, but its Edit and Move buttons
        keep their own targets, so the rest of the item is not a link.
    </p>
    <CollectionList label="Single-link card and item with actions">
        <li class="collection-list-item">
            <Card
                heading="Child health"
                href="#rm-103"
                wholeCardLink
            >
                <p>Health visiting and school nursing records in one place.</p>
            </Card>
        </li>
        <CollectionListItem
            heading="Dental services"
            href="#rm-104"
            description="Routine check-ups booked online."
        >
            <Button
                class="item-action"
                onclick={() => (acted = "edit rm-104")}
                >Edit<ScreenReaderSpan>{"\u00a0"}Dental services</ScreenReaderSpan></Button
            >
            <Button
                class="item-action"
                onclick={() => (acted = "move rm-104")}
                >Move<ScreenReaderSpan>{"\u00a0"}Dental services</ScreenReaderSpan></Button
            >
        </CollectionListItem>
    </CollectionList>
    <p
        class="lists-and-loading-acted"
        data-acted={acted}
    >
        {acted ? `Last action: ${acted}` : ""}
    </p>

    <h2>A table row and its narrow card</h2>
    <RecordTable
        label="Roadmap leads"
        {columns}
        {rows}
    />

    <h2>Rows with actions and details</h2>
    <RecordTable
        label="Roadmap work"
        {columns}
        {rows}
        actionsLabel="Actions"
        bind:expanded
    >
        {#snippet detailsButton(row)}Details<ScreenReaderSpan
                >{"\u00a0"}of {row.cells.title}</ScreenReaderSpan
            >{/snippet}
        {#snippet actions(row)}
            <Button onclick={() => (acted = `edit ${row.id}`)}
                >Edit<ScreenReaderSpan>{"\u00a0"}{row.cells.title}</ScreenReaderSpan></Button
            >
        {/snippet}
        {#snippet details(row)}
            <p>
                {row.cells.title} has {row.cells.items} items.
                <a href="{row.href}-items">See the items</a>
            </p>
        {/snippet}
    </RecordTable>
</main>
