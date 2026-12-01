<script lang="ts">
    // A population indicator with a denominator to inspect (tasks.md P53-T4): an invented district immunization coverage
    // report. The definition, source, period, geography, completeness and last update sit beside the chart, with the inputs in
    // a table. Zero reported, a missing report, a zero denominator and a suppressed cell are four different things, said in
    // words; suppression is applied in src/lib/coverage.ts before anything is shown, so a suppressed district has no numbers
    // in the table, the total, the export or the drill-down. The named follow-up list is shown only to a role allowed to see
    // that district. e2e/immunization-coverage.spec.ts checks it.
    import Header from "#lib/components/Header/Header.svelte";
    import BackLink from "#lib/components/BackLink/BackLink.svelte";
    import BarChart from "#lib/components/BarChart/BarChart.svelte";
    import HorizontalScroller from "#lib/components/HorizontalScroller/HorizontalScroller.svelte";
    import {
        publish,
        total,
        toCsv,
        RAW_REPORTS,
        SUPPRESS_BELOW,
        type Cell,
    } from "#lib/coverage.ts";
    import { onMount, tick } from "svelte";

    const locale = "en-GB";
    const pct = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 0 });
    const cells: Cell[] = RAW_REPORTS.map(publish);
    const sum = total(cells);

    // What a cell says, in words, in the table, the chart's description and the drill-down alike.
    function words(c: Cell): string {
        switch (c.kind) {
            case "coverage":
                return `${pct.format(c.percent)} (${c.numerator} of ${c.denominator.value}${c.denominator.estimated ? ", estimated" : ""})`;
            case "zero-denominator":
                return "Not calculated: no children in the target group";
            case "missing":
                return "No report received";
            case "suppressed":
                return `Suppressed: fewer than ${SUPPRESS_BELOW} children`;
        }
    }

    // Invented follow-up lists, by district; only a role allowed to see a district gets its names.
    const FOLLOW_UP: Record<string, string[]> = {
        North: ["Child A (invented), due MMR dose 1", "Child B (invented), due DTP dose 3"],
        East: ["Child C (invented), due MMR dose 2"],
    };
    const ROLES = {
        analyst: { name: "Regional analyst", districts: [] as string[] },
        north: { name: "North district nurse", districts: ["North"] },
    };
    let role: keyof typeof ROLES = $state("analyst");
    let selected: string | null = $state(null);
    let detailHeading: HTMLHeadingElement | undefined = $state();
    let ready = $state(false);
    onMount(() => (ready = true));
    const chosen = $derived(cells.find((c) => c.district === selected));

    async function drill(district: string) {
        selected = district;
        await tick();
        detailHeading?.focus();
    }

    function download() {
        const url = URL.createObjectURL(new Blob([toCsv(cells)], { type: "text/csv" }));
        const a = document.createElement("a");
        a.href = url;
        a.download = "immunization-coverage.csv";
        a.click();
        URL.revokeObjectURL(url);
    }

    const BAR = 22;
    const chartLabel = `MMR dose 1 coverage by district: ${cells.map((c) => `${c.district} ${words(c)}`).join("; ")}`;
</script>

<svelte:head>
    <title>Immunization coverage — Lily Design System</title>
</svelte:head>

<Header label="Site header">
    <div class="page-wrapper">
        <h1>Immunization coverage</h1>
    </div>
</Header>

<main class="page-wrapper">
    <BackLink href="/">Back to examples</BackLink>

    <p>An invented district report. Every figure, place and child is made up.</p>

    <h2>About this indicator</h2>
    <dl class="coverage-definition">
        <div>
            <dt>Definition</dt>
            <dd>
                Children aged 12 to 23 months who have had MMR dose 1, divided by all children aged
                12 to 23 months
            </dd>
        </div>
        <div>
            <dt>Source</dt>
            <dd>District immunization registers (invented)</dd>
        </div>
        <div>
            <dt>Period</dt>
            <dd>1 July to 30 September 2026</dd>
        </div>
        <div>
            <dt>Geography</dt>
            <dd>Six districts of an invented region</dd>
        </div>
        <div>
            <dt>Completeness</dt>
            <dd>5 of 6 districts reported</dd>
        </div>
        <div>
            <dt>Last update</dt>
            <dd><time datetime="2026-11-28">28 November 2026</time></dd>
        </div>
    </dl>

    <BarChart label={chartLabel}>
        <svg
            viewBox="0 0 320 {cells.length * BAR + 10}"
            width="100%"
            aria-hidden="true"
        >
            {#each cells as c, i (c.district)}
                <text
                    x="0"
                    y={i * BAR + 16}
                    font-size="11"
                    fill="currentColor">{c.district}</text
                >
                {#if c.kind === "coverage"}
                    <rect
                        x="60"
                        y={i * BAR + 5}
                        width={Math.max(1, c.percent * 200)}
                        height="14"
                        fill="currentColor"
                        data-district={c.district}
                    />
                    <text
                        x={66 + c.percent * 200}
                        y={i * BAR + 16}
                        font-size="11"
                        fill="currentColor">{pct.format(c.percent)}</text
                    >
                {:else}
                    <text
                        x="60"
                        y={i * BAR + 16}
                        font-size="11"
                        fill="currentColor"
                        font-style="italic"
                        >{c.kind === "missing"
                            ? "no report"
                            : c.kind === "suppressed"
                              ? "suppressed"
                              : "not calculated"}</text
                    >
                {/if}
            {/each}
        </svg>
        {#snippet dataTable()}
            <HorizontalScroller label="Coverage by district, scrolls sideways">
                <table>
                    <caption>MMR dose 1 coverage by district, July to September 2026</caption>
                    <thead>
                        <tr>
                            <th scope="col">District</th>
                            <th scope="col">Vaccinated</th>
                            <th scope="col">Target group</th>
                            <th scope="col">Coverage</th>
                            <th scope="col">Details</th>
                        </tr>
                    </thead>
                    <tbody>
                        {#each cells as c (c.district)}
                            <tr data-kind={c.kind}>
                                <th scope="row">{c.district}</th>
                                {#if c.kind === "coverage"}
                                    <td>{c.numerator}</td>
                                    <td
                                        >{c.denominator.value}{#if c.denominator.estimated}<br
                                            /><span class="coverage-estimate"
                                                >Estimated: {c.denominator.source}</span
                                            >{/if}</td
                                    >
                                    <td>{pct.format(c.percent)}</td>
                                {:else}
                                    <td colspan="3">{words(c)}</td>
                                {/if}
                                <td>
                                    <button
                                        type="button"
                                        class="button"
                                        disabled={!ready}
                                        onclick={() => drill(c.district)}
                                        >Details for {c.district}</button
                                    >
                                </td>
                            </tr>
                        {/each}
                    </tbody>
                    <tfoot>
                        <tr>
                            <th scope="row">Total of districts with a figure</th>
                            <td>{sum.numerator}</td>
                            <td
                                >{sum.denominator}{#if sum.estimated}<br /><span
                                        class="coverage-estimate">Includes an estimate</span
                                    >{/if}</td
                            >
                            <td
                                >{sum.percent === undefined
                                    ? "Not calculated"
                                    : pct.format(sum.percent)}</td
                            >
                            <td>Leaves out {sum.excluded.join(", ")}</td>
                        </tr>
                    </tfoot>
                </table>
            </HorizontalScroller>
        {/snippet}
    </BarChart>

    <p>
        <button
            type="button"
            class="button"
            disabled={!ready}
            onclick={download}>Download the table as CSV</button
        >
    </p>

    <p>
        <label for="coverage-role">Viewing as</label>
        <select
            id="coverage-role"
            class="select"
            bind:value={role}
        >
            {#each Object.entries(ROLES) as [value, r] (value)}
                <option {value}>{r.name}</option>
            {/each}
        </select>
    </p>

    {#if chosen}
        <section
            class="coverage-detail"
            aria-labelledby="coverage-detail-heading"
        >
            <h2
                id="coverage-detail-heading"
                tabindex="-1"
                bind:this={detailHeading}
            >
                {chosen.district}
            </h2>
            <p class="coverage-detail-figure">{words(chosen)}</p>
            {#if chosen.kind === "coverage" && chosen.denominator.estimated}
                <p>
                    The target group is an estimate from the {chosen.denominator.source}, not a
                    register count.
                </p>
            {/if}
            <h3>Children to follow up</h3>
            {#if chosen.kind === "suppressed"}
                <p>Not shown: the figures for this district are suppressed.</p>
            {:else if !ROLES[role].districts.includes(chosen.district)}
                <p>Your role cannot see named follow-up lists for {chosen.district}.</p>
            {:else if (FOLLOW_UP[chosen.district] ?? []).length === 0}
                <p>No children to follow up.</p>
            {:else}
                <ul class="coverage-follow-up">
                    {#each FOLLOW_UP[chosen.district] as child (child)}<li>{child}</li>{/each}
                </ul>
            {/if}
        </section>
    {/if}
</main>
