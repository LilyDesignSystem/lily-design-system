"use client";

// Find a patient (tasks.md P30-T4, spec/lessons/openemr item 4), ported from the SvelteKit reference: a search of several
// fields; each result shows two identifiers; no results is said in words; a single match is never opened by itself, so the
// person always confirms who they mean; possible duplicates are shown side by side, never merged. Names are folded the same
// way as the query (P59-T3); an exact NHS number is checked before any search and never reaches the address (P59-T2); the
// results say what was searched (P53-T11). e2e/find-patient.spec.ts checks it.

import { useEffect, useRef, useState, type FormEvent } from "react";
import BackLink from "@lily/BackLink";
import Button from "@lily/Button";
import Table from "@lily/Table";
import TableHead from "@lily/TableHead";
import TableBody from "@lily/TableBody";
import TableRow from "@lily/TableRow";
import TableTH from "@lily/TableTH";
import TableTD from "@lily/TableTD";
import EnglandNationalHealthServiceNumberInput from "@lily/EnglandNationalHealthServiceNumberInput";
import { formatPartialDate } from "@lily/clinical-format";
import {
    stripSeparators,
    validateNhsNumber,
    type IdentifierReason,
} from "@lily/national-identifiers";
import { DEMO_PATIENTS, searchKey, type DemoPatient } from "@/lib/demo-patients";

// One list with the patient summary, so a result opens the person it names (P53-T1).
type Person = DemoPatient;
const PEOPLE: Person[] = DEMO_PATIENTS;
const bornLabel = (p: Person) => formatPartialDate(p.born, "en-GB", { month: "short" });
const personKey = (p: Person) => `${p.family}|${p.given}|${p.born}`;

const nhsErrors: Record<IdentifierReason | "empty", string> = {
    empty: "Enter an NHS number",
    characters: "An NHS number has numbers only, with spaces if you like",
    length: "An NHS number is 10 digits long",
    checksum: "This is not a valid NHS number. Check each digit and try again",
    date: "This is not a valid NHS number. Check each digit and try again",
    structure: "This is not a valid NHS number. Check each digit and try again",
};

export default function FindPatientPage() {
    // A search before the page's script is ready would submit natively and reload the page, losing what was typed, so the
    // buttons wait for it.
    const [ready, setReady] = useState(false);
    useEffect(() => setReady(true), []);

    const [family, setFamily] = useState("");
    const [given, setGiven] = useState("");
    const [results, setResults] = useState<Person[] | null>(null);
    const [nhsNumber, setNhsNumber] = useState("");
    const [nhsError, setNhsError] = useState("");
    // Where focus goes once the next render is on screen: the results heading, or the NHS number field with its error.
    const [focus, setFocus] = useState<{ to: "results" | "nhs"; n: number } | null>(null);
    const resultsHeading = useRef<HTMLHeadingElement>(null);

    useEffect(() => {
        if (!focus) return;
        if (focus.to === "results") resultsHeading.current?.focus();
        else document.getElementById("nhs-number")?.focus();
    }, [focus]);

    function search(event: FormEvent) {
        event.preventDefault();
        // The query and the stored names are folded the same way, so "AP GRUFFYDD" and a decomposed "Siân" find the record;
        // the results show the stored spelling.
        const f = searchKey(family);
        const g = searchKey(given);
        setResults(
            PEOPLE.filter(
                (p) =>
                    (!f || searchKey(p.family).startsWith(f)) &&
                    (!g || searchKey(p.given).startsWith(g)),
            ),
        );
        // Focus moves to the results heading, never into a record: even one match waits for the person to choose it.
        setFocus((was) => ({ to: "results", n: (was?.n ?? 0) + 1 }));
    }

    // Exact lookup by NHS number. A number that fails the shared validator is kept as typed, with the reason in words, and
    // finds no one. A valid number matches only its own digits, with or without spaces. The form has no name and no address,
    // so the number never reaches the URL or a server log.
    function searchNumber(event: FormEvent) {
        event.preventDefault();
        const typed = nhsNumber.trim();
        const check =
            typed === ""
                ? { valid: false as const, reason: "empty" as const }
                : validateNhsNumber(typed);
        if (!check.valid) {
            setNhsError(nhsErrors[check.reason]);
            setResults(null);
            setFocus((was) => ({ to: "nhs", n: (was?.n ?? 0) + 1 }));
            return;
        }
        setNhsError("");
        const digits = stripSeparators(typed);
        setResults(PEOPLE.filter((p) => stripSeparators(p.number) === digits));
        setFocus((was) => ({ to: "results", n: (was?.n ?? 0) + 1 }));
    }

    const duplicates = (p: Person) =>
        (results ?? []).filter((q) => personKey(q) === personKey(p)).length > 1;

    return (
        <main className="page-wrapper">
            <BackLink href="/">Back to examples</BackLink>
            <h1>Find a patient</h1>

            <p>
                Search by name, or by an exact NHS number. Every result shows a date of birth and an
                NHS number, a single match is never opened for you, and records that may be the same
                person are shown side by side.
            </p>

            <form
                role="search"
                aria-label="Find a patient"
                onSubmit={search}
            >
                <label htmlFor="family">Family name</label>
                <input
                    id="family"
                    value={family}
                    onChange={(e) => setFamily(e.currentTarget.value)}
                    autoComplete="off"
                />
                <label htmlFor="given">Given name</label>
                <input
                    id="given"
                    value={given}
                    onChange={(e) => setGiven(e.currentTarget.value)}
                    autoComplete="off"
                />
                <Button
                    type="submit"
                    disabled={!ready}
                >
                    Search
                </Button>
            </form>

            <form
                role="search"
                aria-label="Find by NHS number"
                onSubmit={searchNumber}
                noValidate
            >
                <label htmlFor="nhs-number">NHS number</label>
                {nhsError && (
                    <p
                        id="nhs-number-error"
                        className="error-message"
                    >
                        {nhsError}
                    </p>
                )}
                <EnglandNationalHealthServiceNumberInput
                    id="nhs-number"
                    label="NHS number"
                    inputMode="numeric"
                    value={nhsNumber}
                    onChange={setNhsNumber}
                    aria-invalid={nhsError ? "true" : undefined}
                    aria-describedby={nhsError ? "nhs-number-error" : undefined}
                />
                <Button
                    type="submit"
                    disabled={!ready}
                >
                    Find by NHS number
                </Button>
            </form>

            {results !== null && (
                <>
                    <h2
                        ref={resultsHeading}
                        tabIndex={-1}
                    >
                        {results.length === 0
                            ? "No patients match"
                            : results.length === 1
                              ? "1 patient matches"
                              : `${results.length} patients match`}
                    </h2>
                    <p className="find-patient-scope">
                        Searched: this example&apos;s invented patients only, not a national or
                        local register.
                    </p>
                    {results.length === 0 ? (
                        <p>Check the spelling, or search with fewer details.</p>
                    ) : (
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
                                {results.map((p) => (
                                    <TableRow
                                        key={p.number}
                                        data-possible-duplicate={duplicates(p) ? "" : undefined}
                                    >
                                        <TableTH scope="row">
                                            {p.family}, {p.given}
                                            {duplicates(p) && (
                                                <>
                                                    <br />
                                                    <strong>Possible duplicate record</strong>
                                                </>
                                            )}
                                        </TableTH>
                                        <TableTD>
                                            <time dateTime={p.born}>{bornLabel(p)}</time>
                                        </TableTD>
                                        <TableTD>{p.number}</TableTD>
                                        <TableTD>
                                            <a href={`/patient-summary?patient=${p.key}`}>
                                                Open record for {p.given} {p.family}, {bornLabel(p)}
                                                , NHS number {p.number}
                                            </a>
                                        </TableTD>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    )}
                </>
            )}
        </main>
    );
}
