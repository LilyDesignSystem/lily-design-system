<script lang="ts">
    // A search field's clear button in a dialog (tasks.md P93-T6, from the Gemini blueprint). SearchInput with one clear
    // button, in the page's language, shown while there is text; the theme hides the browser's own clear icon because the
    // input is marked data-lily-own-clear. Clearing puts focus back on the field. Filtering hides medicines that do not
    // match but keeps every tick, so a choice made before a search survives it. English and Welsh, and a disabled field.
    // The Welsh is an unreviewed draft: have a Welsh speaker check it. e2e/search-clear.spec.ts checks it.
    import Header from "#lib/components/Header/Header.svelte";
    import BackLink from "#lib/components/BackLink/BackLink.svelte";
    import Button from "#lib/components/Button/Button.svelte";
    import Dialog from "#lib/components/Dialog/Dialog.svelte";
    import SearchInput from "#lib/components/SearchInput/SearchInput.svelte";
    import CheckboxGroup from "#lib/components/CheckboxGroup/CheckboxGroup.svelte";
    import RadioGroup from "#lib/components/RadioGroup/RadioGroup.svelte";

    const messages = {
        en: {
            dialog: "Choose medicines",
            search: "Search medicines",
            clear: "Clear search",
            group: "Medicines",
            none: "No medicines match.",
            chosen: (names: string[]) =>
                names.length ? `Chosen: ${names.join(", ")}` : "None chosen yet.",
            done: "Done",
        },
        cy: {
            dialog: "Dewis meddyginiaethau",
            search: "Chwilio meddyginiaethau",
            clear: "Clirio'r chwilio",
            group: "Meddyginiaethau",
            none: "Dim meddyginiaethau'n cyfateb.",
            chosen: (names: string[]) =>
                names.length ? `Wedi'u dewis: ${names.join(", ")}` : "Dim wedi'u dewis eto.",
            done: "Gorffen",
        },
    } as const;
    type Lang = keyof typeof messages;

    const medicines = ["Amoxicillin", "Aspirin", "Ibuprofen", "Omeprazole", "Paracetamol"];
    let lang = $state<Lang>("en");
    let searchOff = $state(false);
    let open = $state(false);
    let query = $state("");
    const ticked = $state<Record<string, boolean>>({});

    const t = $derived(messages[lang]);
    const shown = $derived(
        medicines.filter((name) => name.toLowerCase().includes(query.trim().toLowerCase())),
    );
    const chosen = $derived(medicines.filter((name) => ticked[name]));

    function clear() {
        query = "";
        // The button goes away once the field is empty, so focus would fall to the dialog: put it back on the field.
        document.getElementById("medicine-search")?.focus();
    }
</script>

<svelte:head>
    <title>A search field's clear button — Lily Design System</title>
</svelte:head>

<Header label="Site header">
    <div class="page-wrapper">
        <h1>A search field's clear button</h1>
    </div>
</Header>

<main class="page-wrapper">
    <BackLink href="/">Back to examples</BackLink>
    <p>
        Choose medicines in a dialog, searching the list as you go. The clear button shows while the
        field has text and puts you back in the field; a medicine you ticked stays ticked while a
        search hides it.
    </p>
    <RadioGroup label="Language">
        <label
            ><input
                type="radio"
                name="lang"
                value="en"
                bind:group={lang}
            /> English</label
        >
        <label
            ><input
                type="radio"
                name="lang"
                value="cy"
                bind:group={lang}
            /> Cymraeg</label
        >
    </RadioGroup>
    <p>
        <label
            ><input
                type="checkbox"
                bind:checked={searchOff}
            /> Turn searching off</label
        >
    </p>
    <Button onclick={() => (open = true)}>Choose medicines</Button>
</main>

<Dialog
    bind:open
    label={t.dialog}
    lang={lang === "cy" ? "cy" : "en"}
>
    <h2>{t.dialog}</h2>
    <div class="search-clear-field">
        <label for="medicine-search">{t.search}</label>
        <SearchInput
            id="medicine-search"
            bind:value={query}
            disabled={searchOff}
            data-lily-own-clear
            autocomplete="off"
        />
        {#if query && !searchOff}
            <Button
                type="button"
                class="search-clear-button"
                onclick={clear}>{t.clear}</Button
            >
        {/if}
    </div>
    <CheckboxGroup label={t.group}>
        {#each medicines as name (name)}
            <label hidden={!shown.includes(name)}>
                <input
                    type="checkbox"
                    name="medicine"
                    value={name}
                    bind:checked={ticked[name]}
                />
                {name}
            </label>
        {/each}
        {#if shown.length === 0}
            <p>{t.none}</p>
        {/if}
    </CheckboxGroup>
    <p role="status">{t.chosen(chosen)}</p>
    <Button onclick={() => (open = false)}>{t.done}</Button>
</Dialog>
