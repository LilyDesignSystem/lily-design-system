import type { JSX } from "@solidjs/web";
import { For, Show, createSignal } from "solid-js";
import { BackLink } from "@lilydesignsystem/solid-headless";

// Public participation and election information (tasks.md P54-T6), ported from the SvelteKit reference as in the React app. An
// invented authority and election. Find where to vote by typing a locality, or by location when the browser allows it: a denied
// or failed location says so and the typed search still works. Polling places are a text list with hours, languages and access,
// not a map. The practice ballot says it is practice on every step, its confirmation included. Results carry the authority's
// publication state; a partial count names no winner. Two proposals are followed from submission to decision and delivery, a
// decline with its reason. e2e/election-information.spec.ts checks it.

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
type Count = {
    declared: boolean;
    areasReported: number;
    areasTotal: number;
    tallies: { candidate: string; votes: number }[];
};

// The dates are calendar days, so they are formatted in UTC: the same in every browser.
const longDate = (when: string) =>
    new Intl.DateTimeFormat("en-GB", {
        day: "numeric",
        month: "long",
        year: "numeric",
        timeZone: "UTC",
    }).format(new Date(when));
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
];

export default function ElectionInformation(): JSX.Element {
    const [query, setQuery] = createSignal("");
    const [found, setFound] = createSignal<Site[] | null>(null);
    const [locationMessage, setLocationMessage] = createSignal("");

    function search(event: Event) {
        event.preventDefault();
        const q = query().trim().toLowerCase();
        setFound(SITES.filter((s) => s.locality.toLowerCase().startsWith(q) && q.length > 0));
    }

    function useLocation() {
        setLocationMessage("Finding your location… You can also type your town or area.");
        if (!("geolocation" in navigator)) {
            setLocationMessage(
                "This browser cannot share your location. Type your town or area instead.",
            );
            return;
        }
        // A browser may never answer if the person ignores its prompt, so the page stops waiting after six seconds.
        let answered = false;
        const notShared = "Your location was not shared. Type your town or area instead.";
        const giveUp = setTimeout(() => {
            if (!answered) setLocationMessage(notShared);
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
                setFound(near.slice(0, 1));
                setLocationMessage("Showing the polling place nearest your location.");
            },
            () => {
                answered = true;
                clearTimeout(giveUp);
                setLocationMessage(notShared);
            },
            { timeout: 5000 },
        );
    }

    // Practice ballot: nothing is recorded or sent.
    const [practiceChoice, setPracticeChoice] = createSignal("");
    const [practiceDone, setPracticeDone] = createSignal(false);

    const [count, setCount] = createSignal<Count>({
        declared: false,
        areasReported: 12,
        areasTotal: 30,
        tallies: [
            { candidate: "A Candidate (invented)", votes: 4210 },
            { candidate: "B Candidate (invented)", votes: 3980 },
        ],
    });
    const leader = () => [...count().tallies].sort((a, b) => b.votes - a.votes)[0];
    function declare() {
        setCount((c) => ({
            ...c,
            declared: true,
            areasReported: c.areasTotal,
            tallies: [
                { candidate: "A Candidate (invented)", votes: 10120 },
                { candidate: "B Candidate (invented)", votes: 10890 },
            ],
        }));
    }

    return (
        <main class="page-wrapper">
            <BackLink href="/">Back to examples</BackLink>
            <h1>Election information</h1>
            <p>An invented authority and election. Nothing here is real.</p>

            <h2>Where to vote</h2>
            <form
                role="search"
                aria-label="Find where to vote"
                onSubmit={search}
            >
                <label for="locality">Town or area</label>
                <input
                    id="locality"
                    class="text-input"
                    autocomplete="address-level2"
                    value={query()}
                    defaultValue={query()}
                    onInput={(e) => setQuery(e.currentTarget.value)}
                />
                <button
                    type="submit"
                    class="button"
                >
                    Find
                </button>
            </form>
            <p>
                <button
                    type="button"
                    class="button"
                    onClick={useLocation}
                >
                    Use my location
                </button>
            </p>
            <p
                class="election-location-message"
                role="status"
            >
                {locationMessage()}
            </p>
            <Show when={found()}>
                {(list) => (
                    <Show
                        when={list().length > 0}
                        fallback={
                            <p class="election-no-sites">
                                No polling place found for "{query()}". Check the spelling, or call
                                0300 000 0001 (invented).
                            </p>
                        }
                    >
                        <ul class="election-sites">
                            <For each={list()}>
                                {(s) => (
                                    <li>
                                        <strong>{s.name}</strong>, {s.locality}. Open {s.hours}.
                                        Help in {s.languages}. {s.access}.
                                    </li>
                                )}
                            </For>
                        </ul>
                    </Show>
                )}
            </Show>

            <h2>Practice ballot</h2>
            <section
                class="election-practice"
                aria-labelledby="practice-heading"
                data-practice=""
            >
                <h3 id="practice-heading">Practice ballot: not a real vote</h3>
                <Show
                    when={!practiceDone()}
                    fallback={
                        <p class="election-practice-done">
                            Practice finished: you chose {practiceChoice()}. This was practice.
                            Nothing was recorded or sent, and you have not voted.
                        </p>
                    }
                >
                    <form
                        novalidate
                        onSubmit={(e) => {
                            e.preventDefault();
                            if (practiceChoice()) setPracticeDone(true);
                        }}
                    >
                        <fieldset class="fieldset">
                            <legend>Practice only: choose one</legend>
                            <For each={["Apple", "Pear"]}>
                                {(value) => (
                                    <label>
                                        <input
                                            type="radio"
                                            name="practice"
                                            value={value}
                                            checked={practiceChoice() === value}
                                            defaultChecked={practiceChoice() === value}
                                            onChange={() => setPracticeChoice(value)}
                                        />{" "}
                                        {value} (practice)
                                    </label>
                                )}
                            </For>
                        </fieldset>
                        <button
                            type="submit"
                            class="button"
                        >
                            Cast practice vote
                        </button>
                    </form>
                </Show>
            </section>

            <h2>Results</h2>
            <section
                class="election-results"
                aria-labelledby="results-heading"
                data-declared={count().declared ? "" : undefined}
            >
                <h3 id="results-heading">Riverside ward (invented)</h3>
                <p class="election-publication">
                    {count().declared
                        ? "Declared by the returning officer (invented). This is the official result."
                        : `Provisional: ${count().areasReported} of ${count().areasTotal} counting areas reported. Not a result; no winner yet.`}
                </p>
                <table>
                    <caption>Votes counted so far</caption>
                    <thead>
                        <tr>
                            <th scope="col">Candidate</th>
                            <th scope="col">Votes</th>
                        </tr>
                    </thead>
                    <tbody>
                        <For each={count().tallies}>
                            {(t) => (
                                <tr>
                                    <th scope="row">
                                        {t.candidate}
                                        <Show when={count().declared && t === leader()}>
                                            <span class="election-winner">, elected</span>
                                        </Show>
                                    </th>
                                    <td>{t.votes.toLocaleString("en-GB")}</td>
                                </tr>
                            )}
                        </For>
                    </tbody>
                </table>
                <Show when={!count().declared}>
                    <button
                        type="button"
                        class="button"
                        onClick={declare}
                    >
                        Simulate the declaration
                    </button>
                </Show>
            </section>

            <h2>Proposals from residents</h2>
            <For each={PROPOSALS}>
                {(p) => {
                    const id = p.title.replace(/\W+/g, "-");
                    return (
                        <section
                            class="election-proposal"
                            aria-labelledby={id}
                        >
                            <h3 id={id}>{p.title}</h3>
                            <ol>
                                <For each={p.steps}>
                                    {([when, what]) => (
                                        <li>
                                            <time datetime={when}>{longDate(when)}</time>: {what}
                                        </li>
                                    )}
                                </For>
                            </ol>
                        </section>
                    );
                }}
            </For>
        </main>
    );
}
