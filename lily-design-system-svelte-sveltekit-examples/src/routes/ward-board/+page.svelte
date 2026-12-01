<script lang="ts">
    // Ward board (spec/healthcare-ui item 9, P27-T9): every bed's state is words, not colour, and live updates are summarised
    // in one polite status region rather than announced cell by cell, so the board stays usable with a screen reader.
    // e2e/healthcare-pages.spec.ts checks it.
    //
    // A historical snapshot (P61-T2, spec/lessons/giussepe198/common-user-interface): an earlier, read-only copy of the board with
    // its ward, date and time on screen. It is its own frozen data, so a change to the current board never reaches it; it has no
    // cleaning action and no live region; returning shows the current board again and puts focus back on the control that
    // opened the snapshot.
    import { onMount, tick } from "svelte";
    import Header from "#lib/components/Header/Header.svelte";
    import BackLink from "#lib/components/BackLink/BackLink.svelte";
    import Button from "#lib/components/Button/Button.svelte";
    import HorizontalScroller from "#lib/components/HorizontalScroller/HorizontalScroller.svelte";
    import Table from "#lib/components/Table/Table.svelte";
    import TableHead from "#lib/components/TableHead/TableHead.svelte";
    import TableBody from "#lib/components/TableBody/TableBody.svelte";
    import TableRow from "#lib/components/TableRow/TableRow.svelte";
    import TableTH from "#lib/components/TableTH/TableTH.svelte";
    import TableTD from "#lib/components/TableTD/TableTD.svelte";
    import EarlyWarningScoreView from "#lib/components/EarlyWarningScoreView/EarlyWarningScoreView.svelte";

    type Bed = {
        bed: string;
        state: "occupied" | "free" | "cleaning";
        patient: string;
        score?: number;
        band?: string;
    };
    const STATE_WORDS = { occupied: "Occupied", free: "Free", cleaning: "Being cleaned" };
    const BAND_WORDS: Record<string, string> = { low: "Low", medium: "Medium", high: "High" };

    let beds: Bed[] = $state([
        { bed: "Bed 1", state: "occupied", patient: "JONES, Mary", score: 1, band: "low" },
        { bed: "Bed 2", state: "occupied", patient: "OKAFOR, Chidi", score: 6, band: "medium" },
        { bed: "Bed 3", state: "cleaning", patient: "" },
        { bed: "Bed 4", state: "free", patient: "" },
    ]);

    const summarise = (list: readonly Bed[]) =>
        `${list.filter((b) => b.state === "free").length} free, ${list.filter((b) => b.state === "cleaning").length} being cleaned, of ${list.length} beds`;
    const summary = $derived(summarise(beds));

    // Invented. Frozen, so nothing on the current board can change it.
    const SNAPSHOT = Object.freeze({
        ward: "Ward 7",
        at: "2026-11-14T06:00",
        atWords: "14 November 2026, 06:00",
        beds: Object.freeze([
            { bed: "Bed 1", state: "occupied", patient: "JONES, Mary", score: 2, band: "low" },
            { bed: "Bed 2", state: "occupied", patient: "OKAFOR, Chidi", score: 3, band: "low" },
            { bed: "Bed 3", state: "cleaning", patient: "" },
            {
                bed: "Bed 4",
                state: "occupied",
                patient: "EXAMPLE, Alexander",
                score: 0,
                band: "low",
            },
        ] as const satisfies readonly Bed[]),
    });
    let view: "current" | "snapshot" = $state("current");
    let snapshotOpener: HTMLButtonElement | undefined = $state();
    let snapshotHeading: HTMLHeadingElement | undefined = $state();

    async function openSnapshot() {
        view = "snapshot";
        await tick();
        snapshotHeading?.focus();
    }

    async function closeSnapshot() {
        view = "current";
        await tick();
        snapshotOpener?.focus();
    }

    // A press before the page's script is ready would be lost without a word, so the button waits for it.
    let ready = $state(false);
    onMount(() => (ready = true));

    function finishCleaning() {
        beds = beds.map((b) => (b.state === "cleaning" ? { ...b, state: "free" } : b));
    }
</script>

<svelte:head>
    <title>Ward board — Lily Design System</title>
</svelte:head>

<Header label="Site header">
    <div class="page-wrapper">
        <h1>Ward board</h1>
    </div>
</Header>

<main class="page-wrapper">
    <BackLink href="/">Back to examples</BackLink>

    <p>
        A ward board. Each bed's state is written in words, and changes are summarised in one status
        line instead of being announced one cell at a time.
    </p>

    {#if view === "current"}
        <p>
            <button
                type="button"
                class="button"
                bind:this={snapshotOpener}
                disabled={!ready}
                onclick={openSnapshot}>View the 06:00 snapshot</button
            >
        </p>

        <p class="ward-board-scope">
            Ward 7, Riverside Hospital (invented), now. Other wards are not shown.
        </p>

        <p
            class="ward-board-summary"
            role="status"
        >
            {summary}
        </p>

        <HorizontalScroller label="Beds on Ward 7">
            <Table label="Beds on Ward 7">
                <TableHead>
                    <TableRow>
                        <TableTH scope="col">Bed</TableTH>
                        <TableTH scope="col">State</TableTH>
                        <TableTH scope="col">Patient</TableTH>
                        <TableTH scope="col">Early warning score</TableTH>
                    </TableRow>
                </TableHead>
                <TableBody>
                    {#each beds as bed (bed.bed)}
                        <TableRow data-state={bed.state}>
                            <TableTH scope="row">{bed.bed}</TableTH>
                            <TableTD>{STATE_WORDS[bed.state]}</TableTD>
                            <TableTD>{bed.patient || "None"}</TableTD>
                            <TableTD>
                                {#if bed.score !== undefined && bed.band}
                                    <EarlyWarningScoreView
                                        system="NEWS2"
                                        score={bed.score}
                                        band={bed.band}
                                        bandLabel={BAND_WORDS[bed.band]}
                                    />
                                {:else}
                                    Not applicable
                                {/if}
                            </TableTD>
                        </TableRow>
                    {/each}
                </TableBody>
            </Table>
        </HorizontalScroller>

        <Button
            disabled={!ready}
            onclick={finishCleaning}>Mark cleaning finished</Button
        >
    {:else}
        <section
            class="ward-board-snapshot"
            aria-labelledby="ward-board-snapshot-heading"
            data-read-only=""
        >
            <h2
                id="ward-board-snapshot-heading"
                tabindex="-1"
                bind:this={snapshotHeading}
            >
                {SNAPSHOT.ward} as it was at <time datetime={SNAPSHOT.at}>{SNAPSHOT.atWords}</time>
            </h2>
            <p>A snapshot: read-only, and not the current state of the ward.</p>
            <p class="ward-board-snapshot-summary">{summarise(SNAPSHOT.beds)}</p>
            <HorizontalScroller label={`Beds on ${SNAPSHOT.ward} at ${SNAPSHOT.atWords}`}>
                <Table label={`Beds on ${SNAPSHOT.ward} at ${SNAPSHOT.atWords}`}>
                    <TableHead>
                        <TableRow>
                            <TableTH scope="col">Bed</TableTH>
                            <TableTH scope="col">State</TableTH>
                            <TableTH scope="col">Patient</TableTH>
                            <TableTH scope="col">Early warning score</TableTH>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {#each SNAPSHOT.beds as bed (bed.bed)}
                            <TableRow data-state={bed.state}>
                                <TableTH scope="row">{bed.bed}</TableTH>
                                <TableTD>{STATE_WORDS[bed.state]}</TableTD>
                                <TableTD>{bed.patient || "None"}</TableTD>
                                <TableTD>
                                    {#if "score" in bed}
                                        <EarlyWarningScoreView
                                            system="NEWS2"
                                            score={bed.score}
                                            band={bed.band}
                                            bandLabel={BAND_WORDS[bed.band]}
                                        />
                                    {:else}
                                        Not applicable
                                    {/if}
                                </TableTD>
                            </TableRow>
                        {/each}
                    </TableBody>
                </Table>
            </HorizontalScroller>
            <p>
                <button
                    type="button"
                    class="button"
                    onclick={closeSnapshot}>Return to the current board</button
                >
            </p>
        </section>
    {/if}
</main>
