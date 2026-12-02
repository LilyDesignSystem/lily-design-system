import { NgTemplateOutlet } from "@angular/common";
import {
    ChangeDetectionStrategy,
    Component,
    ElementRef,
    OnInit,
    computed,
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
import { EarlyWarningScoreView } from "../components/EarlyWarningScoreView";

// Ward board (spec/healthcare-ui item 9, P27-T9), ported from the SvelteKit reference: every bed's state is words, not colour,
// and live updates are summarised in one polite status region rather than announced cell by cell. The list names its scope
// (P53-T11). A historical snapshot (P61-T2) is an earlier, read-only copy of the board with its ward, date and time on screen:
// its own frozen data, with no cleaning action and no live region; returning shows the current board and puts focus back on the
// control that opened it. e2e/ward-board.spec.ts checks it.

type Bed = {
    bed: string;
    state: "occupied" | "free" | "cleaning";
    patient: string;
    score?: number;
    band?: string;
};
const STATE_WORDS = { occupied: "Occupied", free: "Free", cleaning: "Being cleaned" };
const BAND_WORDS: Record<string, string> = { low: "Low", medium: "Medium", high: "High" };
const summarise = (list: readonly Bed[]) =>
    `${list.filter((b) => b.state === "free").length} free, ${list.filter((b) => b.state === "cleaning").length} being cleaned, of ${list.length} beds`;
// Invented. Frozen, so nothing on the current board can change it.
const SNAPSHOT = Object.freeze({
    ward: "Ward 7",
    at: "2026-11-14T06:00",
    atWords: "14 November 2026, 06:00",
    beds: Object.freeze([
        { bed: "Bed 1", state: "occupied", patient: "JONES, Mary", score: 2, band: "low" },
        { bed: "Bed 2", state: "occupied", patient: "OKAFOR, Chidi", score: 3, band: "low" },
        { bed: "Bed 3", state: "cleaning", patient: "" },
        { bed: "Bed 4", state: "occupied", patient: "EXAMPLE, Alexander", score: 0, band: "low" },
    ] as const satisfies readonly Bed[]) as readonly Bed[],
});

@Component({
    selector: "lily-ward-board-page",
    standalone: true,
    imports: [
        NgTemplateOutlet,
        BackLink,
        Button,
        HorizontalScroller,
        Table,
        TableHead,
        TableBody,
        TableRow,
        TableTH,
        TableTD,
        EarlyWarningScoreView,
    ],
    template: `
        <ng-template #bedTable let-label="label" let-beds="beds">
            <lily-horizontal-scroller [label]="label">
                <lily-table [label]="label">
                    <thead lily-table-head>
                        <tr lily-table-row>
                            <th lily-table-th scope="col">Bed</th>
                            <th lily-table-th scope="col">State</th>
                            <th lily-table-th scope="col">Patient</th>
                            <th lily-table-th scope="col">Early warning score</th>
                        </tr>
                    </thead>
                    <tbody lily-table-body>
                        @for (bed of beds; track bed.bed) {
                            <tr lily-table-row [attr.data-state]="bed.state">
                                <th lily-table-th scope="row">{{ bed.bed }}</th>
                                <td lily-table-td>{{ stateWord(bed) }}</td>
                                <td lily-table-td>{{ bed.patient || "None" }}</td>
                                <td lily-table-td>
                                    @if (bed.score !== undefined && bed.band) {
                                        <lily-early-warning-score-view
                                            system="NEWS2"
                                            [score]="bed.score"
                                            [band]="bed.band"
                                            [bandLabel]="bandWord(bed)"
                                        />
                                    } @else {
                                        Not applicable
                                    }
                                </td>
                            </tr>
                        }
                    </tbody>
                </lily-table>
            </lily-horizontal-scroller>
        </ng-template>

        <article class="page-wrapper">
            <lily-back-link href="/">Back to examples</lily-back-link>
            <h1>Ward board</h1>
            <p>
                A ward board. Each bed's state is written in words, and changes are summarised in one status line instead
                of being announced one cell at a time.
            </p>

            @if (view() === "current") {
                <p>
                    <button #opener type="button" class="button" [disabled]="!ready()" (click)="openSnapshot()">
                        View the 06:00 snapshot
                    </button>
                </p>
                <p class="ward-board-scope">Ward 7, Riverside Hospital (invented), now. Other wards are not shown.</p>
                <p class="ward-board-summary" role="status">{{ summary() }}</p>
                <ng-container *ngTemplateOutlet="bedTable; context: { label: 'Beds on Ward 7', beds: beds() }" />
                <lily-button [disabled]="!ready()" (click)="finishCleaning()">Mark cleaning finished</lily-button>
            } @else {
                <section class="ward-board-snapshot" aria-labelledby="ward-board-snapshot-heading" data-read-only="">
                    <h2 #snapshotHeading id="ward-board-snapshot-heading" tabindex="-1">
                        {{ snapshot.ward }} as it was at <time [attr.datetime]="snapshot.at">{{ snapshot.atWords }}</time>
                    </h2>
                    <p>A snapshot: read-only, and not the current state of the ward.</p>
                    <p class="ward-board-snapshot-summary">{{ snapshotSummary }}</p>
                    <ng-container *ngTemplateOutlet="bedTable; context: { label: snapshotLabel, beds: snapshot.beds }" />
                    <p>
                        <button type="button" class="button" (click)="closeSnapshot()">Return to the current board</button>
                    </p>
                </section>
            }
        </article>
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class WardBoardPage implements OnInit {
    readonly stateWords = STATE_WORDS;
    readonly bandWords = BAND_WORDS;
    readonly snapshot = SNAPSHOT;
    readonly snapshotLabel = `Beds on ${SNAPSHOT.ward} at ${SNAPSHOT.atWords}`;
    readonly snapshotSummary = summarise(SNAPSHOT.beds);
    readonly beds = signal<Bed[]>([
        { bed: "Bed 1", state: "occupied", patient: "JONES, Mary", score: 1, band: "low" },
        { bed: "Bed 2", state: "occupied", patient: "OKAFOR, Chidi", score: 6, band: "medium" },
        { bed: "Bed 3", state: "cleaning", patient: "" },
        { bed: "Bed 4", state: "free", patient: "" },
    ]);
    readonly summary = computed(() => summarise(this.beds()));
    readonly view = signal<"current" | "snapshot">("current");
    // A press before the page's script is ready would be lost without a word, so the buttons wait for it.
    readonly ready = signal(false);
    private readonly opener = viewChild<ElementRef<HTMLButtonElement>>("opener");
    private readonly snapshotHeading = viewChild<ElementRef<HTMLHeadingElement>>("snapshotHeading");

    stateWord(bed: Bed) {
        return STATE_WORDS[bed.state];
    }

    bandWord(bed: Bed) {
        return bed.band ? BAND_WORDS[bed.band] : "";
    }

    ngOnInit() {
        if (typeof window !== "undefined") this.ready.set(true);
    }

    openSnapshot() {
        this.view.set("snapshot");
        setTimeout(() => this.snapshotHeading()?.nativeElement.focus());
    }

    closeSnapshot() {
        this.view.set("current");
        setTimeout(() => this.opener()?.nativeElement.focus());
    }

    finishCleaning() {
        this.beds.update((list) =>
            list.map((b) => (b.state === "cleaning" ? { ...b, state: "free" } : b)),
        );
    }
}
