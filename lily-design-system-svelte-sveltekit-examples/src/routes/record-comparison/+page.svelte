<script lang="ts">
    // Compare two versions of a record and choose one value per field (tasks.md P96-T18, from the Roadmaps tracker's
    // "RecordComparison"; Roadmaps' conflict review is the case). The RecordComparison composition puts each field in a
    // Diff with two labelled values: an empty value, long Welsh text and a structured list are here. The sides stack in a
    // narrow container, each still under its source's name; a choice survives a resize because only CSS changes.
    // e2e/record-comparison.spec.ts checks it.
    import Header from "#lib/components/Header/Header.svelte";
    import BackLink from "#lib/components/BackLink/BackLink.svelte";
    import Button from "#lib/components/Button/Button.svelte";
    import RecordComparison, {
        type ComparedField,
        type ComparedSource,
    } from "#lib/compositions/RecordComparison.svelte";

    const sources: [ComparedSource, ComparedSource] = [
        { id: "mine", label: "Your version" },
        { id: "theirs", label: "Published version" },
    ];
    const fields: ComparedField[] = [
        {
            id: "title",
            name: "Title",
            values: [
                { text: "Online repeat prescriptions" },
                { text: "Repeat prescriptions online" },
            ],
        },
        {
            id: "summary-cy",
            name: "Summary in Welsh",
            values: [
                {
                    lang: "cy",
                    text: "Bydd cleifion yn gallu archebu presgripsiynau amlroddadwy drwy Ap GIG Cymru, a gweld pryd y byddant yn barod i'w casglu o'u fferyllfa gymunedol leol.",
                },
                { text: "" },
            ],
        },
        {
            id: "tags",
            name: "Tags",
            values: [
                { items: ["Pharmacy", "NHS Wales App", "Prescriptions"] },
                { items: ["Pharmacy", "Primary care"] },
            ],
        },
    ];

    let choices = $state<Record<string, string>>({});
    const chosen = $derived(Object.keys(choices).length);
    let applied = $state("");

    function apply() {
        applied = fields.map((f) => `${f.id}:${choices[f.id] ?? "none"}`).join(" ");
    }
</script>

<svelte:head>
    <title>Compare two versions of a record — Lily Design System</title>
</svelte:head>

<Header label="Site header">
    <div class="page-wrapper">
        <h1>Compare two versions of a record</h1>
    </div>
</Header>

<main class="page-wrapper">
    <BackLink href="/">Back to examples</BackLink>
    <p>
        Someone published this roadmap item while you were editing it. For each field, choose the
        value to keep. On a narrow screen the two values stack, each under the name of its version.
    </p>

    <h2>Choose a value for each field</h2>
    <RecordComparison
        {fields}
        {sources}
        bind:choices
        choose
        emptyText="No value"
    />
    <p
        class="record-comparison-progress"
        role="status"
    >
        {chosen} of {fields.length} fields chosen.
    </p>
    <Button onclick={apply}>Apply choices</Button>
    {#if applied}
        <p
            class="record-comparison-applied"
            data-applied={applied}
        >
            Choices applied.
        </p>
    {/if}

    <h2>Compare without choosing</h2>
    <RecordComparison
        fields={fields.slice(0, 1)}
        {sources}
        emptyText="No value"
    />
</main>
