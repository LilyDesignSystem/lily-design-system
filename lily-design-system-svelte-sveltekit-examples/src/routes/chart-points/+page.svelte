<script lang="ts">
    // A chart whose points are stepped through on its data table (tasks.md P75-T7a; the decision is beside the chart
    // pattern in AGENTS/components.md). The graphic stays role="img" with no focusable points. The table's rows take a
    // roving tab stop: one Tab reaches the table, Up and Down move a row, Home and End go to the first and last. The
    // focused row sets data-active on its point, which the theme-independent rule below rings, so a sighted keyboard
    // user sees the point too. A screen reader keeps reading mode and its own table commands.
    // e2e/chart-points.spec.ts checks it.
    import Header from "#lib/components/Header/Header.svelte";
    import BackLink from "#lib/components/BackLink/BackLink.svelte";
    import LineChart from "#lib/components/LineChart/LineChart.svelte";

    const readings = [
        { date: "2026-12-07", day: "Monday 7 December", bpm: 64 },
        { date: "2026-12-08", day: "Tuesday 8 December", bpm: 61 },
        { date: "2026-12-09", day: "Wednesday 9 December", bpm: 66 },
        { date: "2026-12-10", day: "Thursday 10 December", bpm: 72 },
        { date: "2026-12-11", day: "Friday 11 December", bpm: 69 },
        { date: "2026-12-12", day: "Saturday 12 December", bpm: 63 },
        { date: "2026-12-13", day: "Sunday 13 December", bpm: 60 },
    ];
    let active = $state(0);
    let focused = $state(false);
    const rows: HTMLTableRowElement[] = $state([]);

    const x = (i: number) => 20 + i * 40;
    const y = (bpm: number) => 110 - (bpm - 50) * 4;
    const points = readings.map((r, i) => `${x(i)},${y(r.bpm)}`).join(" ");

    function onkeydown(event: KeyboardEvent) {
        const last = readings.length - 1;
        const next =
            event.key === "ArrowDown"
                ? Math.min(active + 1, last)
                : event.key === "ArrowUp"
                  ? Math.max(active - 1, 0)
                  : event.key === "Home"
                    ? 0
                    : event.key === "End"
                      ? last
                      : null;
        if (next === null) return;
        event.preventDefault();
        active = next;
        rows[next]?.focus();
    }
</script>

<svelte:head>
    <title>Step through a chart — Lily Design System</title>
</svelte:head>

<Header label="Site header">
    <div class="page-wrapper">
        <h1>Step through a chart</h1>
    </div>
</Header>

<main class="page-wrapper">
    <BackLink href="/">Back to examples</BackLink>

    <p>
        The chart shows a week of resting heart rate. To go through it a day at a time, Tab to the
        table and use the Up and Down arrow keys; the day you are on is ringed in the chart.
    </p>

    <LineChart
        label="Resting heart rate over 7 days, from 60 to 72 beats per minute; the table below has each day"
    >
        <svg
            viewBox="0 0 280 130"
            width="100%"
            aria-hidden="true"
        >
            <polyline
                {points}
                fill="none"
                stroke="currentColor"
                stroke-width="2"
            />
            {#each readings as reading, i (reading.date)}
                <circle
                    class="line-chart-point"
                    cx={x(i)}
                    cy={y(reading.bpm)}
                    r="5"
                    data-active={focused && i === active ? "true" : undefined}
                />
            {/each}
        </svg>
        {#snippet dataTable()}
            <table class="table">
                <caption>Resting heart rate, beats per minute</caption>
                <thead>
                    <tr>
                        <th scope="col">Day</th>
                        <th scope="col">Beats per minute</th>
                    </tr>
                </thead>
                <tbody>
                    {#each readings as reading, i (reading.date)}
                        <tr
                            bind:this={rows[i]}
                            tabindex={i === active ? 0 : -1}
                            {onkeydown}
                            onfocus={() => {
                                active = i;
                                focused = true;
                            }}
                            onblur={() => (focused = false)}
                        >
                            <th scope="row"><time datetime={reading.date}>{reading.day}</time></th>
                            <td>{reading.bpm}</td>
                        </tr>
                    {/each}
                </tbody>
            </table>
        {/snippet}
    </LineChart>
</main>

<style>
    /* The ringed point: drawn in the page's text colour so it holds in every theme and in forced colours. */
    :global(.line-chart-point) {
        fill: Canvas;
        stroke: currentColor;
        stroke-width: 2;
    }
    :global(.line-chart-point[data-active="true"]) {
        stroke-width: 4;
        r: 8;
    }
</style>
