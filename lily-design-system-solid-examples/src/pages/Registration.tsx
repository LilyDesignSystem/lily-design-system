import type { JSX } from "@solidjs/web";
import { For, Show, createSignal } from "solid-js";
import { BackLink } from "@lilydesignsystem/solid-headless";

// Registration beyond a known national identity, and delegated access (tasks.md P53-T5), ported from the SvelteKit reference as
// in the React app. An invented local register. A patient may have one name, a birth date known only to the year or the month, and
// a provisional identity; nothing is invented to fill a gap (no surname, day or number). Each identifier carries its issuer and how
// it was checked. Records that may be the same person are kept, side by side, for a person to decide. A representative acting for a
// dependent sees whose record is open in the heading and in every confirmation, and a sharing permission names who acts, whose
// records, the recipient, the scope, the purpose and the dates, with past access kept apart from future permission.
// e2e/registration.spec.ts checks it.

type Identifier = { kind: string; value: string; issuer: string; verification: string };
type Person = {
    key: string;
    names: string[]; // as the person gives them; one name is a whole name
    born: { year: number; month?: number; day?: number };
    identity: "confirmed" | "provisional";
    identifiers: Identifier[];
    duplicateOf?: string;
};
const REGISTER: Person[] = [
    {
        key: "p1",
        names: ["Amara"],
        born: { year: 1987 },
        identity: "provisional",
        identifiers: [
            {
                kind: "Hospital number",
                value: "RH-004213",
                issuer: "Riverside Hospital (invented)",
                verification: "Issued here at registration",
            },
        ],
    },
    {
        key: "p2",
        names: ["Amara"],
        born: { year: 1987, month: 6 },
        identity: "provisional",
        identifiers: [
            {
                kind: "Clinic number",
                value: "HC-118",
                issuer: "Hillfoot Clinic (invented)",
                verification: "Not checked against a document",
            },
        ],
        duplicateOf: "p1",
    },
    {
        key: "p3",
        names: ["João", "Silva"],
        born: { year: 1990, month: 3 },
        identity: "confirmed",
        identifiers: [
            {
                kind: "Passport",
                value: "CB123456 (invented)",
                issuer: "Portugal",
                verification: "Seen by the registrar",
            },
        ],
    },
];
const MONTHS = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
];
const nameWords = (p: Person) =>
    p.names.length === 1 ? `${p.names[0]} (one name)` : p.names.join(" ");
const bornWords = (b: Person["born"]) =>
    b.day && b.month
        ? `${b.day} ${MONTHS[b.month - 1]} ${b.year}`
        : b.month
          ? `${MONTHS[b.month - 1]} ${b.year} (day not known)`
          : `${b.year} (year only)`;

// Delegated access: one representative, acting for themself or for a dependent.
const ACTORS = {
    self: { heading: "Your records", whose: "your", records: "Kofi Example's" },
    child: {
        heading: "Records for Ama Example (you are acting for them)",
        whose: "Ama Example's",
        records: "Ama Example's",
    },
} as const;
type Actor = keyof typeof ACTORS;

export default function Registration(): JSX.Element {
    const [name, setName] = createSignal("");
    const [year, setYear] = createSignal("");
    const [results, setResults] = createSignal<Person[] | null>(null);
    let resultsHeading: HTMLHeadingElement | undefined;

    function search(event: Event) {
        event.preventDefault();
        const n = name().trim().toLowerCase();
        const y = year().trim();
        setResults(
            REGISTER.filter(
                (p) =>
                    (!n || p.names.some((x) => x.toLowerCase().startsWith(n))) &&
                    (!y || String(p.born.year) === y),
            ),
        );
        // Focus moves to the count once it is on the page, so a screen reader hears how many matched.
        setTimeout(() => resultsHeading?.focus());
    }

    const [actingFor, setActingFor] = createSignal<Actor>("self");
    const [shared, setShared] = createSignal("");
    const actor = () => ACTORS[actingFor()];

    return (
        <main class="page-wrapper">
            <BackLink href="/">Back to examples</BackLink>
            <h1>Registration</h1>
            <p>
                An invented local register. Not everyone has a surname, a full birth date or a
                national number.
            </p>

            <h2>Find someone on the register</h2>
            <form
                role="search"
                aria-label="Find someone on the register"
                onSubmit={search}
            >
                <label for="reg-name">Any name</label>
                <input
                    id="reg-name"
                    class="text-input"
                    autocomplete="off"
                    value={name()}
                    defaultValue={name()}
                    onInput={(e) => setName(e.currentTarget.value)}
                />
                <label for="reg-year">Year of birth</label>
                <input
                    id="reg-year"
                    class="text-input"
                    inputmode="numeric"
                    autocomplete="off"
                    value={year()}
                    defaultValue={year()}
                    onInput={(e) => setYear(e.currentTarget.value)}
                />
                <button
                    type="submit"
                    class="button"
                >
                    Search the register
                </button>
            </form>

            <Show when={results()}>
                {(list) => (
                    <>
                        <h2
                            ref={(el) => (resultsHeading = el)}
                            tabindex="-1"
                        >
                            {list().length === 0
                                ? "No one matches"
                                : list().length === 1
                                  ? "1 record matches"
                                  : `${list().length} records match`}
                        </h2>
                        <p>Searched: this example's invented local register only.</p>
                        <For each={list()}>
                            {(p) => (
                                <section
                                    class="registration-record"
                                    aria-label={`${nameWords(p)}, born ${bornWords(p.born)}`}
                                    data-key={p.key}
                                >
                                    <h3 id={`${p.key}-name`}>{nameWords(p)}</h3>
                                    <dl>
                                        <div>
                                            <dt>Born</dt>
                                            <dd>{bornWords(p.born)}</dd>
                                        </div>
                                        <div>
                                            <dt>Identity</dt>
                                            <dd>
                                                {p.identity === "provisional"
                                                    ? "Provisional: not yet confirmed"
                                                    : "Confirmed"}
                                            </dd>
                                        </div>
                                        <div>
                                            <dt>National number</dt>
                                            <dd>None held</dd>
                                        </div>
                                        <For each={p.identifiers}>
                                            {(id) => (
                                                <div>
                                                    <dt>{id.kind}</dt>
                                                    <dd>
                                                        {id.value}, issued by {id.issuer}.{" "}
                                                        {id.verification}.
                                                    </dd>
                                                </div>
                                            )}
                                        </For>
                                    </dl>
                                    <Show
                                        when={
                                            p.duplicateOf ||
                                            REGISTER.some((q) => q.duplicateOf === p.key)
                                        }
                                    >
                                        <p class="registration-duplicate">
                                            <strong>Possible duplicate:</strong> another record may
                                            be the same person. Kept apart until a person reviews
                                            both.
                                        </p>
                                    </Show>
                                </section>
                            )}
                        </For>
                    </>
                )}
            </Show>

            <h2>Acting for someone else</h2>
            <p>
                <label for="acting-for">Acting for</label>
                <select
                    id="acting-for"
                    class="select"
                    value={actingFor()}
                    onChange={(e) => {
                        setActingFor(e.currentTarget.value as Actor);
                        setShared("");
                    }}
                >
                    <option value="self">Yourself, Kofi Example (invented)</option>
                    <option value="child">Ama Example (invented), your child</option>
                </select>
            </p>
            {/* A plain div, as in the SvelteKit app: as a labelled section, this block made Firefox crash there while axe scanned it
                (tasks.md P53-T5a). The h3 still names it. */}
            <div
                class="registration-delegated"
                data-acting-for={actingFor()}
            >
                <h3 id="delegated-heading">{actor().heading}</h3>
                <dl class="registration-permission">
                    <div>
                        <dt>Who acts</dt>
                        <dd>Kofi Example (invented)</dd>
                    </div>
                    <div>
                        <dt>Whose records</dt>
                        <dd>{actor().records}</dd>
                    </div>
                    <div>
                        <dt>Recipient</dt>
                        <dd>School nurse, Riverside Primary (invented)</dd>
                    </div>
                    <div>
                        <dt>Scope</dt>
                        <dd>Immunization record only</dd>
                    </div>
                    <div>
                        <dt>Purpose</dt>
                        <dd>School entry</dd>
                    </div>
                    <div>
                        <dt>Dates</dt>
                        <dd>1 December 2026 to 31 January 2027</dd>
                    </div>
                </dl>
                <button
                    type="button"
                    class="button"
                    onClick={() =>
                        setShared(
                            `Shared ${actor().whose} immunization record with the school nurse (invented), for school entry, from 1 December 2026 to 31 January 2027.`,
                        )
                    }
                >
                    Share {actor().whose} immunization record
                </button>
                <p
                    class="registration-shared"
                    role="status"
                >
                    {shared()}
                </p>
                <h4>Past access</h4>
                <p class="registration-past">
                    {actingFor() === "child"
                        ? "Viewed by the school nurse on 3 November 2026, under an earlier permission that has ended."
                        : "No one else has viewed your records."}
                </p>
                <h4>Future permission</h4>
                <p class="registration-future">
                    Only what is shared above, until 31 January 2027. You can stop it at any time.
                </p>
            </div>
        </main>
    );
}
