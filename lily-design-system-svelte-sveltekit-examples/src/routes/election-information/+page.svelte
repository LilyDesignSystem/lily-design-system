<script lang="ts">
    // Public participation and election information (tasks.md P54-T6). An invented authority and election. Find where to vote
    // by typing a locality, or by location when the browser allows it: a denied or failed location says so and the typed
    // search still works. Polling places are a text list with hours, languages and access, not a map. The practice ballot
    // says it is practice on every step, its confirmation included. Results carry the authority's publication state; a
    // partial count names no winner. Two proposals are followed from submission to decision and delivery, a decline with its
    // reason. e2e/election-information.spec.ts checks it.
    import Header from "#lib/components/Header/Header.svelte";
    import BackLink from "#lib/components/BackLink/BackLink.svelte";
    import { onMount } from "svelte";

    type Site = {
        locality: string;
        name: string;
        hours: string;
        languages: string;
        access: string;
        lat: number;
        lon: number;
    };
    const SITES: Site[] = [
        {
            locality: "Riverside",
            name: "Riverside Library (invented)",
            hours: "07:00 to 22:00",
            languages: "English, Welsh, Polish",
            access: "Step-free; a large-print ballot and a tactile voting device",
            lat: 51.48,
            lon: -3.18,
        },
        {
            locality: "Hillfoot",
            name: "Hillfoot Community Hall (invented)",
            hours: "07:00 to 22:00",
            languages: "English, Welsh",
            access: "Ramp at the side door; seating while you wait",
            lat: 51.52,
            lon: -3.22,
        },
    ];
    let query = $state("");
    let found: Site[] | null = $state(null);
    let locationMessage = $state("");
    let ready = $state(false);
    onMount(() => (ready = true));

    function search(event: SubmitEvent) {
        event.preventDefault();
        const q = query.trim().toLowerCase();
        found = SITES.filter((s) => s.locality.toLowerCase().startsWith(q) && q.length > 0);
    }

    function useLocation() {
        locationMessage = "Finding your location… You can also type your town or area.";
        if (!("geolocation" in navigator)) {
            locationMessage =
                "This browser cannot share your location. Type your town or area instead.";
            return;
        }
        // A browser may never answer if the person ignores its prompt, so the page stops waiting after six seconds.
        let answered = false;
        const giveUp = setTimeout(() => {
            if (!answered)
                locationMessage = "Your location was not shared. Type your town or area instead.";
        }, 6000);
        navigator.geolocation.getCurrentPosition(
            (pos) => {
                answered = true;
                clearTimeout(giveUp);
                const near = [...SITES].sort(
                    (a, b) =>
                        Math.hypot(a.lat - pos.coords.latitude, a.lon - pos.coords.longitude) -
                        Math.hypot(b.lat - pos.coords.latitude, b.lon - pos.coords.longitude),
                );
                found = near.slice(0, 1);
                locationMessage = "Showing the polling place nearest your location.";
            },
            () => {
                answered = true;
                clearTimeout(giveUp);
                locationMessage = "Your location was not shared. Type your town or area instead.";
            },
            { timeout: 5000 },
        );
    }

    // Practice ballot: nothing is recorded or sent.
    let practiceChoice = $state("");
    let practiceDone = $state(false);

    type Count = {
        declared: boolean;
        areasReported: number;
        areasTotal: number;
        tallies: { candidate: string; votes: number }[];
    };
    let count: Count = $state({
        declared: false,
        areasReported: 12,
        areasTotal: 30,
        tallies: [
            { candidate: "A Candidate (invented)", votes: 4210 },
            { candidate: "B Candidate (invented)", votes: 3980 },
        ],
    });
    const leader = $derived([...count.tallies].sort((a, b) => b.votes - a.votes)[0]);
    function declare() {
        count = {
            ...count,
            declared: true,
            areasReported: count.areasTotal,
            tallies: [
                { candidate: "A Candidate (invented)", votes: 10120 },
                { candidate: "B Candidate (invented)", votes: 10890 },
            ],
        };
    }

    const PROPOSALS = [
        {
            title: "Benches along the river path (invented)",
            steps: [
                ["2026-05-02", "Submitted by a resident"],
                ["2026-06-14", "Decision: approved by the parks committee"],
                ["2026-10-30", "Delivered: six benches installed"],
            ],
        },
        {
            title: "Close Mill Lane to cars on Sundays (invented)",
            steps: [
                ["2026-05-09", "Submitted by a resident"],
                [
                    "2026-07-01",
                    "Decision: declined. The lane is the only route to the care home; the committee will look at a crossing instead.",
                ],
            ],
        },
    ] as const;
</script>

<svelte:head>
    <title>Election information — Lily Design System</title>
</svelte:head>

<Header label="Site header">
    <div class="page-wrapper">
        <h1>Election information</h1>
    </div>
</Header>

<main class="page-wrapper">
    <BackLink href="/">Back to examples</BackLink>
    <p>An invented authority and election. Nothing here is real.</p>

    <h2>Where to vote</h2>
    <form
        role="search"
        aria-label="Find where to vote"
        onsubmit={search}
    >
        <label for="locality">Town or area</label>
        <input
            id="locality"
            class="text-input"
            autocomplete="address-level2"
            bind:value={query}
        />
        <button
            type="submit"
            class="button"
            disabled={!ready}>Find</button
        >
    </form>
    <p>
        <button
            type="button"
            class="button"
            disabled={!ready}
            onclick={useLocation}>Use my location</button
        >
    </p>
    <p
        class="election-location-message"
        role="status"
    >
        {locationMessage}
    </p>
    {#if found !== null}
        {#if found.length === 0}
            <p class="election-no-sites">
                No polling place found for "{query}". Check the spelling, or call 0300 000 0001
                (invented).
            </p>
        {:else}
            <ul class="election-sites">
                {#each found as s (s.name)}
                    <li>
                        <strong>{s.name}</strong>, {s.locality}. Open {s.hours}. Help in {s.languages}.
                        {s.access}.
                    </li>
                {/each}
            </ul>
        {/if}
    {/if}

    <h2>Practice ballot</h2>
    <section
        class="election-practice"
        aria-labelledby="practice-heading"
        data-practice=""
    >
        <h3 id="practice-heading">Practice ballot: not a real vote</h3>
        {#if !practiceDone}
            <form
                novalidate
                onsubmit={(e) => {
                    e.preventDefault();
                    if (practiceChoice) practiceDone = true;
                }}
            >
                <fieldset class="fieldset">
                    <legend>Practice only: choose one</legend>
                    <label
                        ><input
                            type="radio"
                            name="practice"
                            value="Apple"
                            bind:group={practiceChoice}
                        /> Apple (practice)</label
                    >
                    <label
                        ><input
                            type="radio"
                            name="practice"
                            value="Pear"
                            bind:group={practiceChoice}
                        /> Pear (practice)</label
                    >
                </fieldset>
                <button
                    type="submit"
                    class="button"
                    disabled={!ready}>Cast practice vote</button
                >
            </form>
        {:else}
            <p class="election-practice-done">
                Practice finished: you chose {practiceChoice}. This was practice. Nothing was
                recorded or sent, and you have not voted.
            </p>
        {/if}
    </section>

    <h2>Results</h2>
    <section
        class="election-results"
        aria-labelledby="results-heading"
        data-declared={count.declared ? "" : undefined}
    >
        <h3 id="results-heading">Riverside ward (invented)</h3>
        <p class="election-publication">
            {count.declared
                ? "Declared by the returning officer (invented). This is the official result."
                : `Provisional: ${count.areasReported} of ${count.areasTotal} counting areas reported. Not a result; no winner yet.`}
        </p>
        <table>
            <caption>Votes counted so far</caption>
            <thead><tr><th scope="col">Candidate</th><th scope="col">Votes</th></tr></thead>
            <tbody>
                {#each count.tallies as t (t.candidate)}
                    <tr>
                        <th scope="row"
                            >{t.candidate}{#if count.declared && t === leader}<span
                                    class="election-winner">, elected</span
                                >{/if}</th
                        >
                        <td>{t.votes.toLocaleString("en-GB")}</td>
                    </tr>
                {/each}
            </tbody>
        </table>
        {#if !count.declared}
            <button
                type="button"
                class="button"
                disabled={!ready}
                onclick={declare}>Simulate the declaration</button
            >
        {/if}
    </section>

    <h2>Proposals from residents</h2>
    {#each PROPOSALS as p (p.title)}
        <section
            class="election-proposal"
            aria-labelledby={p.title.replace(/\W+/g, "-")}
        >
            <h3 id={p.title.replace(/\W+/g, "-")}>{p.title}</h3>
            <ol>
                {#each p.steps as [when, what] (when)}
                    <li>
                        <time datetime={when}
                            >{new Intl.DateTimeFormat("en-GB", {
                                day: "numeric",
                                month: "long",
                                year: "numeric",
                            }).format(new Date(when))}</time
                        >: {what}
                    </li>
                {/each}
            </ol>
        </section>
    {/each}
</main>
