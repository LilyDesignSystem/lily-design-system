import { ChangeDetectionStrategy, Component, OnInit, computed, signal } from "@angular/core";
import { BackLink } from "../components/BackLink";
import { HorizontalScroller } from "../components/HorizontalScroller";
import { publish, type RawReport, type Cell } from "../lib/coverage";

// A fieldworker's queue and a district population report (tasks.md P54-T5), ported from the SvelteKit reference as in the React
// app. The queue shows each interview's state in words with its time: a draft, finalized on this device, received by the office,
// or returned for correction. The report counts only what the office has received, so interviews finalized offline leave it
// unchanged until they arrive. It shares lib/coverage.ts (shared/coverage.ts) with /immunization-coverage (P53-T4): the same
// publish step, so unavailable stays apart from zero, and a revised denominator shows its revision date. A table, no map tiles.
// Every figure is invented. e2e/fieldwork.spec.ts checks it.

const pct = new Intl.NumberFormat("en-GB", { style: "percent", maximumFractionDigits: 0 });
const day = (iso: string) =>
    new Intl.DateTimeFormat("en-GB", {
        day: "numeric",
        month: "long",
        year: "numeric",
        timeZone: "UTC",
    }).format(new Date(iso));
const at = (iso: string) =>
    new Intl.DateTimeFormat("en-GB", {
        day: "numeric",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
        timeZone: "UTC",
    }).format(new Date(iso));

type Interview = {
    id: string;
    household: string;
    state: "draft" | "finalized" | "received" | "returned";
    at: string;
    note?: string;
};
const STATE_WORDS = {
    draft: "Draft, not finished",
    finalized: "Finalized on this device, not yet received",
    received: "Received by the district office",
    returned: "Returned for correction",
} as const;
const QUEUE: Interview[] = [
    ...Array.from({ length: 10 }, (_, i) => ({
        id: `H-${String(101 + i)}`,
        household: `Household ${101 + i} (invented)`,
        state: "finalized" as const,
        at: `2026-12-01T${String(9 + Math.floor(i / 2)).padStart(2, "0")}:${i % 2 ? "30" : "05"}:00Z`,
    })),
    {
        id: "H-111",
        household: "Household 111 (invented)",
        state: "draft",
        at: "2026-12-01T14:20:00Z",
    },
    {
        id: "H-087",
        household: "Household 87 (invented)",
        state: "returned",
        at: "2026-11-30T16:45:00Z",
        note: "Age of the youngest child is missing",
    },
    {
        id: "H-086",
        household: "Household 86 (invented)",
        state: "received",
        at: "2026-11-28T17:05:00Z",
    },
];
const LAST_SYNC = "2026-11-28T17:05:00Z";

// The office's figures: households with a bed net, of all households. North's census revision is applied on request.
const reportsFor = (revised: boolean): RawReport[] => [
    {
        district: "North",
        received: true,
        numerator: 80,
        denominator: revised
            ? { value: 125, estimated: false, revised: "2026-11-20" }
            : { value: 100, estimated: false },
    },
    {
        district: "East",
        received: true,
        numerator: 0,
        denominator: { value: 60, estimated: false },
    },
    { district: "South", received: false },
];

function words(c: Cell): string {
    switch (c.kind) {
        case "coverage":
            return pct.format(c.percent);
        case "missing":
            return "Unavailable: no report received";
        case "zero-denominator":
            return "Not calculated: no households";
        case "suppressed":
            return "Suppressed";
    }
}

// What a report row shows, worked out once: the template only reads it.
const row = (c: Cell) =>
    c.kind === "coverage"
        ? {
              district: c.district,
              kind: c.kind,
              numerator: c.numerator,
              denominator: c.denominator.value,
              revised: c.denominator.revised ? `Revised ${day(c.denominator.revised)}` : "",
              words: words(c),
          }
        : {
              district: c.district,
              kind: c.kind,
              numerator: null,
              denominator: null,
              revised: "",
              words: words(c),
          };

@Component({
    selector: "lily-fieldwork-page",
    standalone: true,
    imports: [BackLink, HorizontalScroller],
    template: `
        <article class="page-wrapper">
            <lily-back-link href="/">Back to examples</lily-back-link>
            <h1>Fieldwork</h1>
            <p>An invented household survey: one fieldworker's queue, and the district office's report.</p>

            <h2>Your interviews</h2>
            <p class="fieldwork-scope">On this device, offline since {{ lastSyncLabel }}.</p>
            <lily-horizontal-scroller label="Interviews on this device, scrolls sideways">
                <table class="fieldwork-queue">
                    <caption>Interviews on this device</caption>
                    <thead>
                        <tr><th scope="col">Household</th><th scope="col">State</th><th scope="col">When</th></tr>
                    </thead>
                    <tbody>
                        @for (q of queue; track q.id) {
                            <tr [attr.data-state]="q.state">
                                <th scope="row">{{ q.household }}</th>
                                <td>{{ q.words }}</td>
                                <td><time [attr.datetime]="q.at">{{ q.when }}</time></td>
                            </tr>
                        }
                    </tbody>
                </table>
            </lily-horizontal-scroller>

            <h2>District report</h2>
            <dl class="fieldwork-definition">
                <div><dt>Unit</dt><dd>Households</dd></div>
                <div><dt>Indicator</dt><dd>Households with a bed net, of all households</dd></div>
                <div><dt>Geography</dt><dd>Three districts of an invented region</dd></div>
                <div><dt>Period</dt><dd>November 2026</dd></div>
                <div><dt>Source</dt><dd>Interviews received by the district office (invented)</dd></div>
                <div>
                    <dt>Last synchronization</dt>
                    <dd><time [attr.datetime]="lastSync">{{ lastSyncLabel }}</time>; interviews finalized since then are not counted</dd>
                </div>
            </dl>
            <p>
                <label>
                    <input type="checkbox" [checked]="revised()" [disabled]="!ready()" (change)="revised.set($any($event.target).checked)" />
                    Apply North's census revision (125 households)
                </label>
            </p>
            <lily-horizontal-scroller label="Bed nets by district, scrolls sideways">
                <table class="fieldwork-report">
                    <caption>Households with a bed net, by district, November 2026</caption>
                    <thead>
                        <tr>
                            <th scope="col">District</th>
                            <th scope="col">With a bed net</th>
                            <th scope="col">Households</th>
                            <th scope="col">Share</th>
                        </tr>
                    </thead>
                    <tbody>
                        @for (c of rows(); track c.district) {
                            <tr [attr.data-kind]="c.kind">
                                <th scope="row">{{ c.district }}</th>
                                @if (c.kind === "coverage") {
                                    <td>{{ c.numerator }}</td>
                                    <td>
                                        {{ c.denominator }}
                                        @if (c.revised) {
                                            <br /><span class="fieldwork-revised">{{ c.revised }}</span>
                                        }
                                    </td>
                                    <td>{{ c.words }}</td>
                                } @else {
                                    <td colspan="3">{{ c.words }}</td>
                                }
                            </tr>
                        }
                    </tbody>
                </table>
            </lily-horizontal-scroller>
            <p class="fieldwork-north" role="status">North: {{ rows()[0].words }}</p>
        </article>
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class FieldworkPage implements OnInit {
    readonly lastSync = LAST_SYNC;
    readonly lastSyncLabel = at(LAST_SYNC);
    readonly queue = QUEUE.map((q) => ({
        ...q,
        words: STATE_WORDS[q.state] + (q.note ? `: ${q.note}` : ""),
        when: at(q.at),
    }));
    readonly ready = signal(false);
    readonly revised = signal(false);
    readonly rows = computed(() => reportsFor(this.revised()).map(publish).map(row));

    ngOnInit() {
        if (typeof window !== "undefined") this.ready.set(true);
    }
}
