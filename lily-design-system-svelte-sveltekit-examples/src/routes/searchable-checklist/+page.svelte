<script lang="ts">
    // A searchable checklist: assign roadmaps to a team member (tasks.md P96-T17, from the Roadmaps tracker's "Finding
    // and assigning records"). The SearchableChecklist composition (Fieldset + SearchInput + CheckList + CheckListItem)
    // keeps the ticked ids apart from what the search shows, so a choice the search hides survives. The words and the
    // plural rules are this page's: the composition hands over the counts and Intl.PluralRules picks the form. A short
    // list has no search, and an empty collection says so in its own words, not "no matches".
    // e2e/searchable-checklist.spec.ts checks it.
    import Header from "#lib/components/Header/Header.svelte";
    import BackLink from "#lib/components/BackLink/BackLink.svelte";
    import Button from "#lib/components/Button/Button.svelte";
    import SearchableChecklist, {
        type ChecklistCounts,
        type ChecklistItem,
    } from "#lib/compositions/SearchableChecklist.svelte";

    const roadmaps: ChecklistItem[] = [
        { id: "rm-101", label: "Cancer services" },
        { id: "rm-102", label: "Cardiac care" },
        { id: "rm-103", label: "Child health" },
        { id: "rm-104", label: "Dental services" },
        { id: "rm-105", label: "Diabetes care" },
        { id: "rm-106", label: "Digital front door" },
        { id: "rm-107", label: "Eye care" },
        { id: "rm-108", label: "Maternity" },
        { id: "rm-109", label: "Mental health" },
        { id: "rm-110", label: "Pharmacy" },
        { id: "rm-111", label: "Stroke care" },
        { id: "rm-112", label: "Urgent care" },
    ];
    const regions: ChecklistItem[] = [
        { id: "region-north", label: "North", description: "Four clinics, two hospitals" },
        {
            id: "region-south-east",
            label: "South east",
            description: "Six clinics, three hospitals",
        },
        { id: "region-south-west", label: "South west", description: "Five clinics, one hospital" },
    ];

    // English plural forms from Intl.PluralRules; another language brings its own forms and words.
    const plural = new Intl.PluralRules("en");
    const roadmapWord = (n: number) => (plural.select(n) === "one" ? "roadmap" : "roadmaps");
    function roadmapStatus({ total, matches, selected, selectedHidden }: ChecklistCounts) {
        const shown =
            matches === total
                ? `${total} ${roadmapWord(total)}`
                : `${matches} of ${total} ${roadmapWord(total)} shown`;
        const ticked = `${selected} selected`;
        const hidden = selectedHidden ? `, ${selectedHidden} hidden by the search` : "";
        return `${shown}. ${ticked}${hidden}.`;
    }

    let assigned = $state<string[]>(["rm-102"]);
    let query = $state("");
    let chosenRegions = $state<string[]>([]);
    let saved = $state("");

    function onsubmit(event: SubmitEvent) {
        event.preventDefault();
        const data = new FormData(event.currentTarget as HTMLFormElement);
        saved = data.getAll("roadmap").join(" ");
    }
</script>

<svelte:head>
    <title>A searchable checklist — Lily Design System</title>
</svelte:head>

<Header label="Site header">
    <div class="page-wrapper">
        <h1>A searchable checklist</h1>
    </div>
</Header>

<main class="page-wrapper">
    <BackLink href="/">Back to examples</BackLink>
    <p>
        Assign roadmaps to a team member. Search the list to find them; a roadmap you ticked stays
        ticked while a search hides it, and is still saved. Clearing the search keeps you in the
        search field.
    </p>

    <form {onsubmit}>
        <SearchableChecklist
            items={roadmaps}
            bind:selected={assigned}
            bind:query
            name="roadmap"
            legend="Assigned roadmaps"
            searchLabel="Search roadmaps"
            clearLabel="Clear search"
            emptyText="There are no roadmaps yet."
            noMatchesText="No roadmaps match your search."
            status={roadmapStatus}
        />
        <Button type="submit">Save roadmaps</Button>
    </form>
    {#if saved !== ""}
        <p
            class="searchable-checklist-saved"
            data-saved={saved}
        >
            Saved: {saved
                .split(" ")
                .map((id) => roadmaps.find((r) => r.id === id)?.label)
                .join(", ")}
        </p>
    {/if}

    <h2>A short list, with no search</h2>
    <SearchableChecklist
        items={regions}
        bind:selected={chosenRegions}
        legend="Regions"
        searchLabel="Search regions"
        clearLabel="Clear search"
        emptyText="There are no regions yet."
        noMatchesText="No regions match your search."
    />

    <h2>An empty collection</h2>
    <SearchableChecklist
        items={[]}
        legend="Archived roadmaps"
        searchLabel="Search archived roadmaps"
        clearLabel="Clear search"
        emptyText="There are no archived roadmaps."
        noMatchesText="No archived roadmaps match your search."
    />
</main>
