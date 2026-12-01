<script lang="ts">
    // Find a patient (tasks.md P30-T4, spec/lessons/openemr item 4): a search of several fields; each result shows two
    // identifiers; no results is said in words; a single match is never opened by itself, so the person always confirms who
    // they mean; possible duplicates are shown side by side, never merged. e2e/find-patient.spec.ts checks it.
    import { onMount, tick } from "svelte";
    import Header from "#lib/components/Header/Header.svelte";
    import BackLink from "#lib/components/BackLink/BackLink.svelte";
    import Button from "#lib/components/Button/Button.svelte";
    import Table from "#lib/components/Table/Table.svelte";
    import TableHead from "#lib/components/TableHead/TableHead.svelte";
    import TableBody from "#lib/components/TableBody/TableBody.svelte";
    import TableRow from "#lib/components/TableRow/TableRow.svelte";
    import TableTH from "#lib/components/TableTH/TableTH.svelte";
    import TableTD from "#lib/components/TableTD/TableTD.svelte";
    import { formatPartialDate } from "#lib/components/clinical-format.ts";
    import EnglandNationalHealthServiceNumberInput from "#lib/components/EnglandNationalHealthServiceNumberInput/EnglandNationalHealthServiceNumberInput.svelte";
    import {
        stripSeparators,
        validateNhsNumber,
        type IdentifierReason,
    } from "#lib/components/national-identifiers.ts";
    import { DEMO_PATIENTS, searchKey, type DemoPatient } from "#lib/demo-patients.ts";

    // One list with the patient summary, so a result opens the person it names (P53-T1).
    type Person = DemoPatient;
    const PEOPLE: Person[] = DEMO_PATIENTS;
    const bornLabel = (p: Person) => formatPartialDate(p.born, "en-GB", { month: "short" });

    // A search before the page's script is ready would submit natively and reload the page, losing what was typed, so the
    // buttons wait for it.
    let ready = $state(false);
    onMount(() => (ready = true));

    let family = $state("");
    let given = $state("");
    let results: Person[] | null = $state(null);
    let resultsHeading: HTMLHeadingElement | undefined = $state();

    async function search(event: SubmitEvent) {
        event.preventDefault();
        // The query and the stored names are folded the same way (P59-T3), so "AP GRUFFYDD" and a decomposed "Siân" find the
        // record; the results show the stored spelling.
        const f = searchKey(family);
        const g = searchKey(given);
        results = PEOPLE.filter(
            (p) =>
                (!f || searchKey(p.family).startsWith(f)) &&
                (!g || searchKey(p.given).startsWith(g)),
        );
        // Focus moves to the results heading, never into a record: even one match waits for the person to choose it.
        await tick();
        resultsHeading?.focus();
    }

    // Exact lookup by NHS number (P59-T2). The number is checked with the shared validator before any search: a number that
    // fails is kept as typed, with the reason in words, and finds no one. A valid number matches only its own digits, with or
    // without spaces. The form has no `name` and no address, so the number never reaches the URL or a server log.
    let nhsNumber = $state("");
    let nhsError = $state("");
    let nhsInput: HTMLInputElement | null = null;
    const nhsErrors: Record<IdentifierReason | "empty", string> = {
        empty: "Enter an NHS number",
        characters: "An NHS number has numbers only, with spaces if you like",
        length: "An NHS number is 10 digits long",
        checksum: "This is not a valid NHS number. Check each digit and try again",
        date: "This is not a valid NHS number. Check each digit and try again",
        structure: "This is not a valid NHS number. Check each digit and try again",
    };

    async function searchNumber(event: SubmitEvent) {
        event.preventDefault();
        const typed = nhsNumber.trim();
        const check =
            typed === ""
                ? { valid: false as const, reason: "empty" as const }
                : validateNhsNumber(typed);
        if (!check.valid) {
            nhsError = nhsErrors[check.reason];
            results = null;
            await tick();
            nhsInput ??= document.getElementById("nhs-number") as HTMLInputElement | null;
            nhsInput?.focus();
            return;
        }
        nhsError = "";
        const digits = stripSeparators(typed);
        results = PEOPLE.filter((p) => stripSeparators(p.number) === digits);
        await tick();
        resultsHeading?.focus();
    }

    const key = (p: Person) => `${p.family}|${p.given}|${p.born}`;
    const duplicates = (p: Person) => (results ?? []).filter((q) => key(q) === key(p)).length > 1;
</script>

<svelte:head>
    <title>Find a patient — Lily Design System</title>
</svelte:head>

<Header label="Site header">
    <div class="page-wrapper">
        <h1>Find a patient</h1>
    </div>
</Header>

<main class="page-wrapper">
    <BackLink href="/">Back to examples</BackLink>

    <p>
        Search by name, or by an exact NHS number. Every result shows a date of birth and an NHS
        number, a single match is never opened for you, and records that may be the same person are
        shown side by side.
    </p>

    <form
        role="search"
        aria-label="Find a patient"
        onsubmit={search}
    >
        <label for="family">Family name</label>
        <input
            id="family"
            bind:value={family}
            autocomplete="off"
        />
        <label for="given">Given name</label>
        <input
            id="given"
            bind:value={given}
            autocomplete="off"
        />
        <Button
            type="submit"
            disabled={!ready}>Search</Button
        >
    </form>

    <form
        role="search"
        aria-label="Find by NHS number"
        onsubmit={searchNumber}
        novalidate
    >
        <label for="nhs-number">NHS number</label>
        {#if nhsError}
            <p
                id="nhs-number-error"
                class="error-message"
            >
                {nhsError}
            </p>
        {/if}
        <EnglandNationalHealthServiceNumberInput
            id="nhs-number"
            label="NHS number"
            inputmode="numeric"
            bind:value={nhsNumber}
            aria-invalid={nhsError ? "true" : undefined}
            aria-describedby={nhsError ? "nhs-number-error" : undefined}
        />
        <Button
            type="submit"
            disabled={!ready}>Find by NHS number</Button
        >
    </form>

    {#if results !== null}
        <h2
            bind:this={resultsHeading}
            tabindex="-1"
        >
            {results.length === 0
                ? "No patients match"
                : results.length === 1
                  ? "1 patient matches"
                  : `${results.length} patients match`}
        </h2>
        <p class="find-patient-scope">
            Searched: this example's invented patients only, not a national or local register.
        </p>
        {#if results.length === 0}
            <p>Check the spelling, or search with fewer details.</p>
        {:else}
            <Table label="Matching patients">
                <TableHead>
                    <TableRow>
                        <TableTH scope="col">Name</TableTH>
                        <TableTH scope="col">Date of birth</TableTH>
                        <TableTH scope="col">NHS number</TableTH>
                        <TableTH scope="col">Record</TableTH>
                    </TableRow>
                </TableHead>
                <TableBody>
                    {#each results as p (p.number)}
                        <TableRow data-possible-duplicate={duplicates(p) ? "" : undefined}>
                            <TableTH scope="row">
                                {p.family}, {p.given}{#if duplicates(p)}<br /><strong
                                        >Possible duplicate record</strong
                                    >{/if}
                            </TableTH>
                            <TableTD><time datetime={p.born}>{bornLabel(p)}</time></TableTD>
                            <TableTD>{p.number}</TableTD>
                            <TableTD
                                ><a href={`/patient-summary?patient=${p.key}`}
                                    >Open record for {p.given}
                                    {p.family}, {bornLabel(p)}, NHS number {p.number}</a
                                ></TableTD
                            >
                        </TableRow>
                    {/each}
                </TableBody>
            </Table>
        {/if}
    {/if}
</main>
