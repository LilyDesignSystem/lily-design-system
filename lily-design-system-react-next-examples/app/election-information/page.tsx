"use client";

// Public participation and election information (tasks.md P54-T6), ported from the SvelteKit reference. An invented authority and
// election. Find where to vote by typing a locality, or by location when the browser allows it: a denied or failed location says
// so and the typed search still works. Polling places are a text list with hours, languages and access, not a map. The practice
// ballot says it is practice on every step, its confirmation included. Results carry the authority's publication state; a partial
// count names no winner. Two proposals are followed from submission to decision and delivery, a decline with its reason.
// e2e/election-information.spec.ts checks it.

import { useEffect, useState, type FormEvent } from "react";
import BackLink from "@lily/BackLink";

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

// The dates are calendar days, so they are formatted in UTC: the same on the server and in every browser.
const longDate = (when: string) =>
    new Intl.DateTimeFormat("en-GB", {
        day: "numeric",
        month: "long",
        year: "numeric",
        timeZone: "UTC",
    }).format(new Date(when));

export default function ElectionInformationPage() {
    const [query, setQuery] = useState("");
    const [found, setFound] = useState<Site[] | null>(null);
    const [locationMessage, setLocationMessage] = useState("");
    const [ready, setReady] = useState(false);
    useEffect(() => setReady(true), []);

    function search(event: FormEvent) {
        event.preventDefault();
        const q = query.trim().toLowerCase();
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
        const giveUp = setTimeout(() => {
            if (!answered)
                setLocationMessage("Your location was not shared. Type your town or area instead.");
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
                setLocationMessage("Your location was not shared. Type your town or area instead.");
            },
            { timeout: 5000 },
        );
    }

    // Practice ballot: nothing is recorded or sent.
    const [practiceChoice, setPracticeChoice] = useState("");
    const [practiceDone, setPracticeDone] = useState(false);

    const [count, setCount] = useState<Count>({
        declared: false,
        areasReported: 12,
        areasTotal: 30,
        tallies: [
            { candidate: "A Candidate (invented)", votes: 4210 },
            { candidate: "B Candidate (invented)", votes: 3980 },
        ],
    });
    const leader = [...count.tallies].sort((a, b) => b.votes - a.votes)[0];
    function declare() {
        setCount({
            ...count,
            declared: true,
            areasReported: count.areasTotal,
            tallies: [
                { candidate: "A Candidate (invented)", votes: 10120 },
                { candidate: "B Candidate (invented)", votes: 10890 },
            ],
        });
    }

    return (
        <main className="page-wrapper">
            <BackLink href="/">Back to examples</BackLink>
            <h1>Election information</h1>
            <p>An invented authority and election. Nothing here is real.</p>

            <h2>Where to vote</h2>
            <form
                role="search"
                aria-label="Find where to vote"
                onSubmit={search}
            >
                <label htmlFor="locality">Town or area</label>
                <input
                    id="locality"
                    className="text-input"
                    autoComplete="address-level2"
                    value={query}
                    onChange={(e) => setQuery(e.currentTarget.value)}
                />
                <button
                    type="submit"
                    className="button"
                    disabled={!ready}
                >
                    Find
                </button>
            </form>
            <p>
                <button
                    type="button"
                    className="button"
                    disabled={!ready}
                    onClick={useLocation}
                >
                    Use my location
                </button>
            </p>
            <p
                className="election-location-message"
                role="status"
            >
                {locationMessage}
            </p>
            {found !== null &&
                (found.length === 0 ? (
                    <p className="election-no-sites">
                        No polling place found for &quot;{query}&quot;. Check the spelling, or call
                        0300 000 0001 (invented).
                    </p>
                ) : (
                    <ul className="election-sites">
                        {found.map((s) => (
                            <li key={s.name}>
                                <strong>{s.name}</strong>, {s.locality}. Open {s.hours}. Help in{" "}
                                {s.languages}. {s.access}.
                            </li>
                        ))}
                    </ul>
                ))}

            <h2>Practice ballot</h2>
            <section
                className="election-practice"
                aria-labelledby="practice-heading"
                data-practice=""
            >
                <h3 id="practice-heading">Practice ballot: not a real vote</h3>
                {!practiceDone ? (
                    <form
                        noValidate
                        onSubmit={(e) => {
                            e.preventDefault();
                            if (practiceChoice) setPracticeDone(true);
                        }}
                    >
                        <fieldset className="fieldset">
                            <legend>Practice only: choose one</legend>
                            {["Apple", "Pear"].map((value) => (
                                <label key={value}>
                                    <input
                                        type="radio"
                                        name="practice"
                                        value={value}
                                        checked={practiceChoice === value}
                                        onChange={() => setPracticeChoice(value)}
                                    />{" "}
                                    {value} (practice)
                                </label>
                            ))}
                        </fieldset>
                        <button
                            type="submit"
                            className="button"
                            disabled={!ready}
                        >
                            Cast practice vote
                        </button>
                    </form>
                ) : (
                    <p className="election-practice-done">
                        Practice finished: you chose {practiceChoice}. This was practice. Nothing
                        was recorded or sent, and you have not voted.
                    </p>
                )}
            </section>

            <h2>Results</h2>
            <section
                className="election-results"
                aria-labelledby="results-heading"
                data-declared={count.declared ? "" : undefined}
            >
                <h3 id="results-heading">Riverside ward (invented)</h3>
                <p className="election-publication">
                    {count.declared
                        ? "Declared by the returning officer (invented). This is the official result."
                        : `Provisional: ${count.areasReported} of ${count.areasTotal} counting areas reported. Not a result; no winner yet.`}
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
                        {count.tallies.map((t) => (
                            <tr key={t.candidate}>
                                <th scope="row">
                                    {t.candidate}
                                    {count.declared && t === leader && (
                                        <span className="election-winner">, elected</span>
                                    )}
                                </th>
                                <td>{t.votes.toLocaleString("en-GB")}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {!count.declared && (
                    <button
                        type="button"
                        className="button"
                        disabled={!ready}
                        onClick={declare}
                    >
                        Simulate the declaration
                    </button>
                )}
            </section>

            <h2>Proposals from residents</h2>
            {PROPOSALS.map((p) => (
                <section
                    key={p.title}
                    className="election-proposal"
                    aria-labelledby={p.title.replace(/\W+/g, "-")}
                >
                    <h3 id={p.title.replace(/\W+/g, "-")}>{p.title}</h3>
                    <ol>
                        {p.steps.map(([when, what]) => (
                            <li key={when}>
                                <time dateTime={when}>{longDate(when)}</time>: {what}
                            </li>
                        ))}
                    </ol>
                </section>
            ))}
        </main>
    );
}
