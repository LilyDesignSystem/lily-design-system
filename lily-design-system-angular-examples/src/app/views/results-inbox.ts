import {
    ChangeDetectionStrategy,
    Component,
    ElementRef,
    OnInit,
    computed,
    effect,
    signal,
    viewChild,
} from "@angular/core";
import { BackLink } from "../components/BackLink";
import { Button } from "../components/Button";
import { HorizontalScroller } from "../components/HorizontalScroller";
import { Table } from "../components/Table";
import { TableHead } from "../components/TableHead";
import { TableBody } from "../components/TableBody";
import { TableRow } from "../components/TableRow";
import { TableTH } from "../components/TableTH";
import { TableTD } from "../components/TableTD";
import { ObservationView } from "../components/ObservationView";

// Results inbox (tasks.md P40-T7, spec/lessons/ehr-products item 9), ported from the SvelteKit reference: results awaiting
// review, each with two identifiers, the result's flag in words, a priority in words and data-priority, and a review state in
// words. Rows are chosen with real checkboxes and a select-all with a mixed state; the bulk actions are buttons named for what
// they do. A change is summarised once in a polite status line and focus stays on the button. The list names its scope
// (P53-T11). e2e/results-inbox.spec.ts checks it.

type Result = {
    id: string;
    patient: string;
    born: string;
    number: string;
    test: string;
    value: string;
    unit: string;
    interpretation: string;
    flagLabel: string;
    range: string;
    received: string;
    receivedLabel: string;
    priority: "routine" | "urgent";
    reviewedBy?: string;
};
const PRIORITY_WORDS = { routine: "Routine", urgent: "Urgent" };
// The reviewer is the signed-in clinician; the time is when the button was pressed. Both are the application's.
const REVIEWER = "Dr A. Rahman";
const START: Result[] = [
    {
        id: "r1",
        patient: "JONES, Mary",
        born: "4 Mar 1958",
        number: "943 476 5919",
        test: "Potassium",
        value: "5.9",
        unit: "mmol/L",
        interpretation: "H",
        flagLabel: "High",
        range: "3.5–5.3",
        received: "2026-11-20T08:12",
        receivedLabel: "08:12",
        priority: "urgent",
    },
    {
        id: "r2",
        patient: "OKAFOR, Chidi",
        born: "12 Jul 1990",
        number: "943 476 5870",
        test: "Haemoglobin",
        value: "131",
        unit: "g/L",
        interpretation: "N",
        flagLabel: "",
        range: "130–170",
        received: "2026-11-20T08:40",
        receivedLabel: "08:40",
        priority: "routine",
    },
    {
        id: "r3",
        patient: "NGUYEN, Linh",
        born: "30 Sep 1977",
        number: "943 476 5900",
        test: "Sodium",
        value: "128",
        unit: "mmol/L",
        interpretation: "L",
        flagLabel: "Low",
        range: "133–146",
        received: "2026-11-20T09:05",
        receivedLabel: "09:05",
        priority: "routine",
    },
];

@Component({
    selector: "lily-results-inbox-page",
    standalone: true,
    imports: [
        BackLink,
        Button,
        HorizontalScroller,
        Table,
        TableHead,
        TableBody,
        TableRow,
        TableTH,
        TableTD,
        ObservationView,
    ],
    template: `
        <article class="page-wrapper">
            <lily-back-link href="/">Back to examples</lily-back-link>
            <h1>Results inbox</h1>
            <p>
                Results waiting for a clinician to review. Each flag, priority and review state is written in words; choose
                results with the checkboxes and act on them together.
            </p>
            <p class="results-inbox-coverage">
                Example General Practice (invented), results received today: {{ results().length }}, oldest first;
                {{ unreviewed() }} not yet reviewed. Results for other practices and earlier days are not in this list.
            </p>
            <div class="results-inbox-actions" role="group" aria-label="Actions on the selected results">
                <lily-button [disabled]="!ready()" (click)="markReviewed()">Mark selected as reviewed</lily-button>
                <lily-button [disabled]="!ready()" (click)="markUrgent()">Mark selected as urgent</lily-button>
            </div>
            <p class="results-inbox-summary" role="status">{{ summary() }}</p>

            <lily-horizontal-scroller label="Results waiting for review">
                <lily-table label="Results waiting for review">
                    <thead lily-table-head>
                        <tr lily-table-row>
                            <th lily-table-th scope="col">
                                <input
                                    #selectAll
                                    type="checkbox"
                                    aria-label="Select all results"
                                    [disabled]="!ready()"
                                    [checked]="allSelected()"
                                    (change)="toggleAll($any($event.target).checked)"
                                />
                            </th>
                            <th lily-table-th scope="col">Patient</th>
                            <th lily-table-th scope="col">Result</th>
                            <th lily-table-th scope="col">Received</th>
                            <th lily-table-th scope="col">Priority</th>
                            <th lily-table-th scope="col">Review</th>
                        </tr>
                    </thead>
                    <tbody lily-table-body>
                        @for (r of results(); track r.id) {
                            <tr lily-table-row [attr.data-priority]="r.priority" [attr.data-reviewed]="r.reviewedBy ? '' : null">
                                <td lily-table-td>
                                    <input
                                        type="checkbox"
                                        [attr.aria-label]="'Select ' + r.test + ' for ' + r.patient"
                                        [disabled]="!ready()"
                                        [checked]="selected().includes(r.id)"
                                        (change)="toggle(r.id, $any($event.target).checked)"
                                    />
                                </td>
                                <th lily-table-th scope="row">{{ r.patient }}<br />Born {{ r.born }}, NHS number {{ r.number }}</th>
                                <td lily-table-td>
                                    {{ r.test }}:
                                    <lily-observation-view
                                        [value]="r.value"
                                        [unit]="r.unit"
                                        [interpretation]="r.interpretation"
                                        [flagLabel]="r.flagLabel"
                                        [range]="r.range"
                                    />
                                </td>
                                <td lily-table-td><time [attr.datetime]="r.received">{{ r.receivedLabel }}</time></td>
                                <td lily-table-td>{{ priorityWords[r.priority] }}</td>
                                <td lily-table-td>{{ r.reviewedBy ? "Reviewed by " + r.reviewedBy : "Not reviewed" }}</td>
                            </tr>
                        }
                    </tbody>
                </lily-table>
            </lily-horizontal-scroller>
        </article>
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class ResultsInboxPage implements OnInit {
    readonly priorityWords = PRIORITY_WORDS;
    readonly results = signal(START);
    readonly selected = signal<string[]>([]);
    readonly summary = signal("");
    readonly unreviewed = computed(() => this.results().filter((r) => !r.reviewedBy).length);
    readonly allSelected = computed(() => this.selected().length === this.results().length);
    // A choice before the page's script is ready would be lost without a word, so the controls wait for it.
    readonly ready = signal(false);
    private readonly selectAll = viewChild<ElementRef<HTMLInputElement>>("selectAll");

    constructor() {
        // The select-all box shows "some" as its mixed state, which a screen reader announces as "mixed".
        effect(() => {
            const box = this.selectAll()?.nativeElement;
            if (box) box.indeterminate = this.selected().length > 0 && !this.allSelected();
        });
    }

    ngOnInit() {
        if (typeof window !== "undefined") this.ready.set(true);
    }

    toggleAll(on: boolean) {
        this.selected.set(on ? this.results().map((r) => r.id) : []);
    }

    toggle(id: string, on: boolean) {
        this.selected.update((list) => (on ? [...list, id] : list.filter((x) => x !== id)));
    }

    markReviewed() {
        const chosen = this.selected();
        if (chosen.length === 0) return this.summary.set("Select at least one result first.");
        this.results.update((list) =>
            list.map((r) =>
                chosen.includes(r.id) ? { ...r, reviewedBy: `${REVIEWER} at 09:30` } : r,
            ),
        );
        this.summary.set(`${chosen.length} marked as reviewed.`);
        this.selected.set([]);
    }

    markUrgent() {
        const chosen = this.selected();
        if (chosen.length === 0) return this.summary.set("Select at least one result first.");
        this.results.update((list) =>
            list.map((r) => (chosen.includes(r.id) ? { ...r, priority: "urgent" } : r)),
        );
        this.summary.set(`${chosen.length} marked as urgent.`);
    }
}
