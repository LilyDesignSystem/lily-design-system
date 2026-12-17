<script lang="ts">
    // A people picker: choose a roadmap's lead (tasks.md P96-T17, from the Roadmaps tracker's "Finding and assigning
    // records"). The PeoplePicker composition is a native Select for a short list and a Combobox for a long one. Each
    // person is an opaque id, a name and optional text that tells them apart, so the two Sam Joneses are two choices a
    // screen reader can tell apart. Assigning is the page's: it shows the busy state, and when it fails it keeps the
    // choice and passes its own error message to the picker. e2e/people-picker.spec.ts checks it.
    import Header from "#lib/components/Header/Header.svelte";
    import BackLink from "#lib/components/BackLink/BackLink.svelte";
    import Button from "#lib/components/Button/Button.svelte";
    import PeoplePicker, { type Person } from "#lib/compositions/PeoplePicker.svelte";

    const team: Person[] = [
        { id: "p-4821", name: "Alex Morgan", detail: "Delivery manager" },
        { id: "p-1093", name: "Priya Shah", detail: "Clinical lead" },
        { id: "p-2210", name: "Sam Jones", detail: "Cardiff, product owner" },
        { id: "p-7756", name: "Sam Jones", detail: "Swansea, service designer" },
        { id: "p-3307", name: "Wei Chen" },
    ];
    const others: Person[] = [
        "Aisha Bello",
        "Bethan Lloyd",
        "Carlos Ruiz",
        "Dafydd Evans",
        "Elena Popescu",
        "Farah Khan",
        "Gareth Price",
        "Hana Sato",
        "Ifan Rees",
        "Jonas Berg",
        "Kemi Adeyemi",
        "Lucía Gómez",
        "Megan Hughes",
        "Nia Thomas",
        "Olu Okafor",
    ].map((name, i) => ({
        id: `p-9${String(i).padStart(3, "0")}`,
        name,
        detail: "Digital services",
    }));

    let everyone = $state(false);
    let fail = $state(false);
    let lead = $state("");
    let busy = $state(false);
    let error = $state<string | undefined>(undefined);
    let done = $state("");

    const people = $derived(everyone ? [...team, ...others] : team);
    // The page's words for one person; the picker never joins a name and its detail itself.
    const personText = (person: Person) =>
        person.detail ? `${person.name}, ${person.detail}` : person.name;

    async function assign() {
        if (!lead || busy) return;
        busy = true;
        error = undefined;
        done = "";
        const person = people.find((p) => p.id === lead)!;
        // A stand-in for the app's request; the app decides who is eligible and who may assign.
        await new Promise((resolve) => setTimeout(resolve, 300));
        busy = false;
        if (fail) {
            error = `${personText(person)} could not be made the lead. Try again.`;
            return;
        }
        done = `${personText(person)} is now the lead.`;
    }
</script>

<svelte:head>
    <title>A people picker — Lily Design System</title>
</svelte:head>

<Header label="Site header">
    <div class="page-wrapper">
        <h1>A people picker</h1>
    </div>
</Header>

<main class="page-wrapper">
    <BackLink href="/">Back to examples</BackLink>
    <p>
        Choose the lead for a roadmap. A short team is a native select; the whole organisation is a
        combobox you can type in. Two people called Sam Jones are told apart by their place and
        role. If assigning fails, your choice stays and the error says what happened.
    </p>
    <p>
        <label
            ><input
                type="checkbox"
                bind:checked={everyone}
            /> Show everyone in the organisation</label
        >
    </p>
    <p>
        <label
            ><input
                type="checkbox"
                bind:checked={fail}
            /> Make the next assignment fail</label
        >
    </p>

    <PeoplePicker
        {people}
        bind:value={lead}
        label="Roadmap lead"
        description="The person who answers questions about this roadmap."
        {error}
        errorPrefix="Error:"
        chooseText="Choose a person"
        optionLabel={personText}
        resultsLabel={(n) => (n === 1 ? "1 person matches" : `${n} people match`)}
        noResultsLabel="Nobody matches"
    />
    <Button
        disabled={busy}
        disabledFocusable
        aria-busy={busy || undefined}
        onclick={assign}>Assign lead</Button
    >
    <p
        class="people-picker-outcome"
        role="status"
    >
        {busy ? "Assigning…" : (error ?? done)}
    </p>
    <p
        class="people-picker-value"
        data-value={lead}
    >
        Chosen id: <code>{lead || "none"}</code>
    </p>
</main>
