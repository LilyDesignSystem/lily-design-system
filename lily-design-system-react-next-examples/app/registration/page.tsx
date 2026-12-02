"use client";

// Registration beyond a known national identity, and delegated access (tasks.md P53-T5), ported from the SvelteKit reference. An
// invented local register. A patient may have one name, a birth date known only to the year or the month, and a provisional
// identity; nothing is invented to fill a gap (no surname, day or number). Each identifier carries its issuer and how it was
// checked. Records that may be the same person are kept, side by side, for a person to decide. A representative acting for a
// dependent sees whose record is open in the heading and in every confirmation, and a sharing permission names who acts, whose
// records, the recipient, the scope, the purpose and the dates, with past access kept apart from future permission.
// e2e/registration.spec.ts checks it.

import { useEffect, useRef, useState, type FormEvent } from "react";
import BackLink from "@lily/BackLink";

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
    self: { name: "Kofi Example (invented)", heading: "Your records", whose: "your" },
    child: {
        name: "Ama Example (invented), your child",
        heading: "Records for Ama Example (you are acting for them)",
        whose: "Ama Example's",
    },
} as const;

export default function RegistrationPage() {
    const [name, setName] = useState("");
    const [year, setYear] = useState("");
    const [results, setResults] = useState<Person[] | null>(null);
    const [searches, setSearches] = useState(0);
    const resultsHeading = useRef<HTMLHeadingElement>(null);
    const [ready, setReady] = useState(false);
    useEffect(() => setReady(true), []);
    useEffect(() => {
        if (searches > 0) resultsHeading.current?.focus();
    }, [searches]);

    function search(event: FormEvent) {
        event.preventDefault();
        const n = name.trim().toLowerCase();
        const y = year.trim();
        setResults(
            REGISTER.filter(
                (p) =>
                    (!n || p.names.some((x) => x.toLowerCase().startsWith(n))) &&
                    (!y || String(p.born.year) === y),
            ),
        );
        setSearches((s) => s + 1);
    }

    const [actingFor, setActingFor] = useState<keyof typeof ACTORS>("self");
    const [shared, setShared] = useState("");
    function share() {
        setShared(
            `Shared ${ACTORS[actingFor].whose} immunization record with the school nurse (invented), for school entry, from 1 December 2026 to 31 January 2027.`,
        );
    }

    return (
        <main className="page-wrapper">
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
                <label htmlFor="reg-name">Any name</label>
                <input
                    id="reg-name"
                    className="text-input"
                    autoComplete="off"
                    value={name}
                    onChange={(e) => setName(e.currentTarget.value)}
                />
                <label htmlFor="reg-year">Year of birth</label>
                <input
                    id="reg-year"
                    className="text-input"
                    inputMode="numeric"
                    autoComplete="off"
                    value={year}
                    onChange={(e) => setYear(e.currentTarget.value)}
                />
                <button
                    type="submit"
                    className="button"
                    disabled={!ready}
                >
                    Search the register
                </button>
            </form>

            {results !== null && (
                <>
                    <h2
                        ref={resultsHeading}
                        tabIndex={-1}
                    >
                        {results.length === 0
                            ? "No one matches"
                            : results.length === 1
                              ? "1 record matches"
                              : `${results.length} records match`}
                    </h2>
                    <p>Searched: this example&apos;s invented local register only.</p>
                    {results.map((p) => (
                        <section
                            key={p.key}
                            className="registration-record"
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
                                {p.identifiers.map((id) => (
                                    <div key={id.value}>
                                        <dt>{id.kind}</dt>
                                        <dd>
                                            {id.value}, issued by {id.issuer}. {id.verification}.
                                        </dd>
                                    </div>
                                ))}
                            </dl>
                            {(p.duplicateOf || REGISTER.some((q) => q.duplicateOf === p.key)) && (
                                <p className="registration-duplicate">
                                    <strong>Possible duplicate:</strong> another record may be the
                                    same person. Kept apart until a person reviews both.
                                </p>
                            )}
                        </section>
                    ))}
                </>
            )}

            <h2>Acting for someone else</h2>
            <p>
                <label htmlFor="acting-for">Acting for</label>
                <select
                    id="acting-for"
                    className="select"
                    value={actingFor}
                    onChange={(e) => {
                        setActingFor(e.currentTarget.value as keyof typeof ACTORS);
                        setShared("");
                    }}
                >
                    <option value="self">Yourself, Kofi Example (invented)</option>
                    <option value="child">Ama Example (invented), your child</option>
                </select>
            </p>
            {/* A plain div, as in the SvelteKit app: as a labelled section, this block made Firefox crash there while axe
                scanned it (tasks.md P53-T5a). The h3 still names it. */}
            <div
                className="registration-delegated"
                data-acting-for={actingFor}
            >
                <h3 id="delegated-heading">{ACTORS[actingFor].heading}</h3>
                <dl className="registration-permission">
                    <div>
                        <dt>Who acts</dt>
                        <dd>Kofi Example (invented)</dd>
                    </div>
                    <div>
                        <dt>Whose records</dt>
                        <dd>{actingFor === "self" ? "Kofi Example's" : "Ama Example's"}</dd>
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
                    className="button"
                    disabled={!ready}
                    onClick={share}
                >
                    Share {ACTORS[actingFor].whose} immunization record
                </button>
                <p
                    className="registration-shared"
                    role="status"
                >
                    {shared}
                </p>
                <h4>Past access</h4>
                <p className="registration-past">
                    {actingFor === "child"
                        ? "Viewed by the school nurse on 3 November 2026, under an earlier permission that has ended."
                        : "No one else has viewed your records."}
                </p>
                <h4>Future permission</h4>
                <p className="registration-future">
                    Only what is shared above, until 31 January 2027. You can stop it at any time.
                </p>
            </div>
        </main>
    );
}
