import type { JSX } from "@solidjs/web";
import { For, Show, createSignal } from "solid-js";
import {
    BackLink,
    Button,
    Table,
    TableBody,
    TableHead,
    TableRow,
    TableTD,
    TableTH,
    formatPartialDate,
} from "@lilydesignsystem/solid-headless";
import {
    EnglandNationalHealthServiceNumberInput,
    stripSeparators,
    validateNhsNumber,
} from "@lilydesignsystem/solid-headless-identifiers";
import { DEMO_PATIENTS, searchKey, type DemoPatient } from "../lib/demo-patients";

// Find a patient (tasks.md P30-T4, spec/lessons/openemr item 4), ported from the SvelteKit reference as in the React app: a search of
// several fields; each result shows two identifiers; no results is said in words; a single match is never opened by itself, so the
// person always confirms who they mean; possible duplicates are shown side by side, never merged. Names are folded the same way as
// the query (P59-T3); an exact NHS number is checked before any search and never reaches the address (P59-T2); the results say what
// was searched (P53-T11). e2e/find-patient.spec.ts checks it.

// One list with the patient summary, so a result opens the person it names (P53-T1).
type Person = DemoPatient;
const PEOPLE: Person[] = DEMO_PATIENTS;
const bornLabel = (p: Person) => formatPartialDate(p.born, "en-GB", { month: "short" });
const personKey = (p: Person) => `${p.family}|${p.given}|${p.born}`;

const nhsErrors: Record<string, string> = {
    empty: "Enter an NHS number",
    characters: "An NHS number has numbers only, with spaces if you like",
    length: "An NHS number is 10 digits long",
    checksum: "This is not a valid NHS number. Check each digit and try again",
    date: "This is not a valid NHS number. Check each digit and try again",
    structure: "This is not a valid NHS number. Check each digit and try again",
};

export default function FindPatient(): JSX.Element {
    const [family, setFamily] = createSignal("");
    const [given, setGiven] = createSignal("");
    const [results, setResults] = createSignal<Person[] | null>(null);
    const [nhsNumber, setNhsNumber] = createSignal("");
    const [nhsError, setNhsError] = createSignal("");
    let resultsHeading: HTMLHeadingElement | undefined;
    // Focus moves once the next render is on screen: to the results heading, never into a record, or to the NHS number field.
    const focusResults = () => setTimeout(() => resultsHeading?.focus());

    function search(event: Event) {
        event.preventDefault();
        // The query and the stored names are folded the same way, so "AP GRUFFYDD" and a decomposed "Siân" find the record; the
        // results show the stored spelling.
        const f = searchKey(family());
        const g = searchKey(given());
        setResults(
            PEOPLE.filter(
                (p) =>
                    (!f || searchKey(p.family).startsWith(f)) &&
                    (!g || searchKey(p.given).startsWith(g)),
            ),
        );
        focusResults();
    }

    // Exact lookup by NHS number. A number that fails the shared validator is kept as typed, with the reason in words, and finds no
    // one. A valid number matches only its own digits, with or without spaces. The form has no name and no address, so the number
    // never reaches the URL or a server log.
    function searchNumber(event: Event) {
        event.preventDefault();
        const typed = nhsNumber().trim();
        const check =
            typed === "" ? { valid: false as const, reason: "empty" } : validateNhsNumber(typed);
        if (!check.valid) {
            setNhsError(nhsErrors[check.reason]);
            setResults(null);
            setTimeout(() => document.getElementById("nhs-number")?.focus());
            return;
        }
        setNhsError("");
        const digits = stripSeparators(typed);
        setResults(PEOPLE.filter((p) => stripSeparators(p.number) === digits));
        focusResults();
    }

    const duplicates = (p: Person) =>
        (results() ?? []).filter((q) => personKey(q) === personKey(p)).length > 1;

    return (
        <main class="page-wrapper">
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
                <label for="family">Family name</label>
                <input
                    id="family"
                    value={family()}
                    defaultValue={family()}
                    onInput={(e) => setFamily(e.currentTarget.value)}
                    autocomplete="off"
                />
                <label for="given">Given name</label>
                <input
                    id="given"
                    value={given()}
                    defaultValue={given()}
                    onInput={(e) => setGiven(e.currentTarget.value)}
                    autocomplete="off"
                />
                <Button type="submit">Search</Button>
            </form>

            <form
                role="search"
                aria-label="Find by NHS number"
                onSubmit={searchNumber}
                novalidate
            >
                <label for="nhs-number">NHS number</label>
                <Show when={nhsError()}>
                    <p
                        id="nhs-number-error"
                        class="error-message"
                    >
                        {nhsError()}
                    </p>
                </Show>
                <EnglandNationalHealthServiceNumberInput
                    id="nhs-number"
                    label="NHS number"
                    inputmode="numeric"
                    value={nhsNumber()}
                    onChange={setNhsNumber}
                    aria-invalid={nhsError() ? "true" : undefined}
                    aria-describedby={nhsError() ? "nhs-number-error" : undefined}
                />
                <Button type="submit">Find by NHS number</Button>
            </form>

            <Show when={results()}>
                {(list) => (
                    <>
                        <h2
                            ref={(el) => (resultsHeading = el)}
                            tabindex="-1"
                        >
                            {list().length === 0
                                ? "No patients match"
                                : list().length === 1
                                  ? "1 patient matches"
                                  : `${list().length} patients match`}
                        </h2>
                        <p class="find-patient-scope">
                            Searched: this example's invented patients only, not a national or local
                            register.
                        </p>
                        <Show
                            when={list().length > 0}
                            fallback={<p>Check the spelling, or search with fewer details.</p>}
                        >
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
                                    <For each={list()}>
                                        {(p) => (
                                            <TableRow
                                                data-possible-duplicate={
                                                    duplicates(p) ? "" : undefined
                                                }
                                            >
                                                <TableTH scope="row">
                                                    {p.family}, {p.given}
                                                    <Show when={duplicates(p)}>
                                                        <br />
                                                        <strong>Possible duplicate record</strong>
                                                    </Show>
                                                </TableTH>
                                                <TableTD>
                                                    <time datetime={p.born}>{bornLabel(p)}</time>
                                                </TableTD>
                                                <TableTD>{p.number}</TableTD>
                                                <TableTD>
                                                    <a href={`/patient-summary?patient=${p.key}`}>
                                                        Open record for {p.given} {p.family},{" "}
                                                        {bornLabel(p)}, NHS number {p.number}
                                                    </a>
                                                </TableTD>
                                            </TableRow>
                                        )}
                                    </For>
                                </TableBody>
                            </Table>
                        </Show>
                    </>
                )}
            </Show>
        </main>
    );
}
