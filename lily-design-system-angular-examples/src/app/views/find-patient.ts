import {
    ChangeDetectionStrategy,
    Component,
    ElementRef,
    OnInit,
    signal,
    viewChild,
} from "@angular/core";
import { BackLink } from "../components/BackLink";
import { Button } from "../components/Button";
import { Table } from "../components/Table";
import { TableHead } from "../components/TableHead";
import { TableBody } from "../components/TableBody";
import { TableRow } from "../components/TableRow";
import { TableTH } from "../components/TableTH";
import { TableTD } from "../components/TableTD";
import { formatPartialDate } from "../components/clinical-format";
import {
    stripSeparators,
    validateNhsNumber,
    type IdentifierReason,
} from "../components/national-identifiers";
import { DEMO_PATIENTS, searchKey, type DemoPatient } from "../lib/demo-patients";

// Find a patient (tasks.md P30-T4, spec/lessons/openemr item 4), ported from the SvelteKit reference: a search of several fields;
// each result shows two identifiers; no results is said in words; a single match is never opened by itself; possible duplicates
// are shown side by side, never merged. Names are folded the same way as the query (P59-T3); an exact NHS number is checked
// before any search and never reaches the address (P59-T2); the results say what was searched (P53-T11).
//
// The NHS number field is a plain input with the component's class: the Angular EnglandNationalHealthServiceNumberInput has no
// way to put aria-invalid, aria-describedby or inputmode on its own <input>, and this form needs all three.
// e2e/find-patient.spec.ts checks it.

type Person = DemoPatient;
const PEOPLE: Person[] = DEMO_PATIENTS;
const nhsErrors: Record<IdentifierReason | "empty", string> = {
    empty: "Enter an NHS number",
    characters: "An NHS number has numbers only, with spaces if you like",
    length: "An NHS number is 10 digits long",
    checksum: "This is not a valid NHS number. Check each digit and try again",
    date: "This is not a valid NHS number. Check each digit and try again",
    structure: "This is not a valid NHS number. Check each digit and try again",
};
const key = (p: Person) => `${p.family}|${p.given}|${p.born}`;

@Component({
    selector: "lily-find-patient-page",
    standalone: true,
    imports: [BackLink, Button, Table, TableHead, TableBody, TableRow, TableTH, TableTD],
    template: `
        <article class="page-wrapper">
            <lily-back-link href="/">Back to examples</lily-back-link>
            <h1>Find a patient</h1>
            <p>
                Search by name, or by an exact NHS number. Every result shows a date of birth and an NHS number, a single
                match is never opened for you, and records that may be the same person are shown side by side.
            </p>

            <form role="search" aria-label="Find a patient" (submit)="search($event)">
                <label for="family">Family name</label>
                <input id="family" autocomplete="off" [value]="family()" (input)="family.set($any($event.target).value)" />
                <label for="given">Given name</label>
                <input id="given" autocomplete="off" [value]="given()" (input)="given.set($any($event.target).value)" />
                <lily-button type="submit" [disabled]="!ready()">Search</lily-button>
            </form>

            <form role="search" aria-label="Find by NHS number" novalidate (submit)="searchNumber($event)">
                <label for="nhs-number">NHS number</label>
                @if (nhsError()) {
                    <p id="nhs-number-error" class="error-message">{{ nhsError() }}</p>
                }
                <input
                    #nhsInput
                    id="nhs-number"
                    class="england-national-health-service-number-input"
                    type="text"
                    inputmode="numeric"
                    autocomplete="off"
                    spellcheck="false"
                    [value]="nhsNumber()"
                    (input)="nhsNumber.set($any($event.target).value)"
                    [attr.aria-invalid]="nhsError() ? 'true' : null"
                    [attr.aria-describedby]="nhsError() ? 'nhs-number-error' : null"
                />
                <lily-button type="submit" [disabled]="!ready()">Find by NHS number</lily-button>
            </form>

            @if (results(); as found) {
                <h2 #resultsHeading tabindex="-1">{{ heading(found.length) }}</h2>
                <p class="find-patient-scope">
                    Searched: this example's invented patients only, not a national or local register.
                </p>
                @if (found.length === 0) {
                    <p>Check the spelling, or search with fewer details.</p>
                } @else {
                    <lily-table label="Matching patients">
                        <thead lily-table-head>
                            <tr lily-table-row>
                                <th lily-table-th scope="col">Name</th>
                                <th lily-table-th scope="col">Date of birth</th>
                                <th lily-table-th scope="col">NHS number</th>
                                <th lily-table-th scope="col">Record</th>
                            </tr>
                        </thead>
                        <tbody lily-table-body>
                            @for (p of found; track p.number) {
                                <tr lily-table-row [attr.data-possible-duplicate]="duplicates(p) ? '' : null">
                                    <th lily-table-th scope="row">
                                        {{ p.family }}, {{ p.given }}@if (duplicates(p)) {<br /><strong>Possible duplicate record</strong>}
                                    </th>
                                    <td lily-table-td><time [attr.datetime]="p.born">{{ bornLabel(p) }}</time></td>
                                    <td lily-table-td>{{ p.number }}</td>
                                    <td lily-table-td>
                                        <a [attr.href]="'/patient-summary?patient=' + p.key"
                                            >Open record for {{ p.given }} {{ p.family }}, {{ bornLabel(p) }}, NHS number {{ p.number }}</a
                                        >
                                    </td>
                                </tr>
                            }
                        </tbody>
                    </lily-table>
                }
            }
        </article>
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class FindPatientPage implements OnInit {
    // A search before the page's script is ready would submit natively and reload the page, losing what was typed.
    readonly ready = signal(false);
    readonly family = signal("");
    readonly given = signal("");
    readonly results = signal<Person[] | null>(null);
    readonly nhsNumber = signal("");
    readonly nhsError = signal("");
    private readonly resultsHeading = viewChild<ElementRef<HTMLHeadingElement>>("resultsHeading");
    private readonly nhsInput = viewChild<ElementRef<HTMLInputElement>>("nhsInput");

    ngOnInit() {
        if (typeof window !== "undefined") this.ready.set(true);
    }

    heading(count: number) {
        return count === 0
            ? "No patients match"
            : count === 1
              ? "1 patient matches"
              : `${count} patients match`;
    }

    bornLabel(p: Person) {
        return formatPartialDate(p.born, "en-GB", { month: "short" });
    }

    duplicates(p: Person) {
        return (this.results() ?? []).filter((q) => key(q) === key(p)).length > 1;
    }

    // Focus moves after the next render: to the results heading, never into a record, or to the NHS number with its error.
    private focusLater(target: () => HTMLElement | undefined) {
        setTimeout(() => target()?.focus());
    }

    search(event: Event) {
        event.preventDefault();
        // The query and the stored names are folded the same way (P59-T3); the results show the stored spelling.
        const f = searchKey(this.family());
        const g = searchKey(this.given());
        this.results.set(
            PEOPLE.filter(
                (p) =>
                    (!f || searchKey(p.family).startsWith(f)) &&
                    (!g || searchKey(p.given).startsWith(g)),
            ),
        );
        this.focusLater(() => this.resultsHeading()?.nativeElement);
    }

    // Exact lookup by NHS number: checked with the shared validator before any search, kept as typed when it fails, and never
    // in the address, because the form has no name and no action.
    searchNumber(event: Event) {
        event.preventDefault();
        const typed = this.nhsNumber().trim();
        const check =
            typed === ""
                ? { valid: false as const, reason: "empty" as const }
                : validateNhsNumber(typed);
        if (!check.valid) {
            this.nhsError.set(nhsErrors[check.reason]);
            this.results.set(null);
            this.focusLater(() => this.nhsInput()?.nativeElement);
            return;
        }
        this.nhsError.set("");
        const digits = stripSeparators(typed);
        this.results.set(PEOPLE.filter((p) => stripSeparators(p.number) === digits));
        this.focusLater(() => this.resultsHeading()?.nativeElement);
    }
}
