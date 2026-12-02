import {
    ChangeDetectionStrategy,
    Component,
    ElementRef,
    Injector,
    afterNextRender,
    computed,
    inject,
    signal,
    viewChild,
} from "@angular/core";
import { BackLink } from "../components/BackLink";
import { LineChart } from "../components/LineChart";
import { ObservationView } from "../components/ObservationView";
import { EarlyWarningScoreView } from "../components/EarlyWarningScoreView";

// Observations chart (spec/healthcare-ui item 9, P27-T9), ported from the SvelteKit reference as in the React app: a line chart of a
// vital sign with its data table as a sibling (the chart pattern), the latest value as an ObservationView with its flag in words,
// and the early warning score shown, not computed. The time axis is elapsed time over a fixed period (P61-T1), and a dictated
// reading is reviewed before it reaches the chart (P61-T3). e2e/observations-chart.spec.ts checks it.

// One list, as the host's own validated code supplies it: each reading with its interpretation, and the score for it. The headline,
// the chart, its description and the table are all read from it, so they cannot disagree.
type Reading = {
    time: string;
    rate: number;
    code: string;
    flag?: string;
    // A reading added on this page has no score until the host's validated code computes one.
    score?: number;
    band?: string;
    bandWords?: string;
    escalation?: string;
};
const ALL: Reading[] = [
    {
        time: "06:00",
        rate: 18,
        code: "N",
        score: 0,
        band: "low",
        bandWords: "Low",
        escalation: "Routine monitoring",
    },
    {
        time: "07:00",
        rate: 19,
        code: "N",
        score: 0,
        band: "low",
        bandWords: "Low",
        escalation: "Routine monitoring",
    },
    {
        time: "10:00",
        rate: 20,
        code: "N",
        score: 0,
        band: "low",
        bandWords: "Low",
        escalation: "Routine monitoring",
    },
    {
        time: "14:00",
        rate: 23,
        code: "H",
        flag: "High",
        score: 2,
        band: "low",
        bandWords: "Low",
        escalation: "Ward-based response",
    },
    {
        time: "18:00",
        rate: 26,
        code: "H",
        flag: "High",
        score: 5,
        band: "medium",
        bandWords: "Medium",
        escalation: "Urgent ward-based response",
    },
    {
        time: "22:00",
        rate: 16,
        code: "N",
        score: 1,
        band: "low",
        bandWords: "Low",
        escalation: "Ward-based response",
    },
];

// The time axis is elapsed time (GTAB-085, spec/lessons/giussepe198/common-user-interface; P61-T1): an hour is the same width
// anywhere on it, so readings taken at uneven intervals keep their real gaps. The displayed period is fixed, 06:00 to 22:00, so
// revealing a later reading never moves the ones already plotted.
const minutes = (time: string) => {
    const [h, m] = time.split(":").map(Number);
    return h * 60 + m;
};
const periodStart = minutes("06:00");
const periodEnd = minutes("22:00");
const timeToX = (time: string) =>
    20 + ((minutes(time) - periodStart) / (periodEnd - periodStart)) * 180;
// 5 to 55 breaths/min fills the height, so a dictated 50 is plotted, not drawn off the chart.
const rateToY = (rate: number) => 100 - (rate - 5) * 1.8;

// Reviewing a dictated reading (P61-T3). A scripted transcript stands in for the recogniser: it heard "fifteen" or "fifty", so both
// are offered and neither is chosen. Choosing fills the field, which the person can correct; nothing changes on the chart until
// Confirm, which adds exactly one reading with the reviewed value and its unit. Cancel discards the draft. All input is synthetic.
const DICTATED_AT = "19:00";
const CANDIDATES = ["15", "50"];

@Component({
    selector: "lily-observations-chart-page",
    standalone: true,
    imports: [BackLink, LineChart, ObservationView, EarlyWarningScoreView],
    template: `
        <article class="page-wrapper">
            <lily-back-link href="/">Back to examples</lily-back-link>
            <h1>Observations chart</h1>
            <p>
                Respiration rate for an invented patient on 14 November 2026, with the latest reading and the early warning score
                your own validated code computed.
            </p>

            <p>
                Latest, <time [attr.datetime]="latest().time">{{ latest().time }}</time>:
                <lily-observation-view
                    label="Respiration rate"
                    [value]="'' + latest().rate"
                    unit="breaths/min"
                    [interpretation]="latest().code"
                    [flagLabel]="latest().flag ?? ''"
                    range="12–20"
                />
            </p>
            <p>
                @if (latest().score !== undefined && latest().band && latest().bandWords) {
                    <lily-early-warning-score-view
                        system="NEWS2"
                        [score]="latest().score!"
                        [band]="latest().band!"
                        [bandLabel]="latest().bandWords!"
                        [escalation]="latest().escalation ?? ''"
                    />
                } @else {
                    <span class="observations-chart-unscored">NEWS2: not yet scored for the {{ latest().time }} reading</span>
                }
            </p>

            <p>
                <button type="button" class="button" [disabled]="shown() === total" (click)="shown.set(total)">
                    Show the 22:00 reading
                </button>
            </p>

            <lily-line-chart [label]="chartLabel()">
                <svg viewBox="0 0 220 110" width="100%" aria-hidden="true">
                    <polyline [attr.points]="points()" fill="none" stroke="currentColor" stroke-width="2" />
                    @for (r of plotted(); track r.time) {
                        <circle [attr.cx]="r.x" [attr.cy]="r.y" r="2.5" fill="currentColor" [attr.data-time]="r.time" />
                    }
                </svg>
                <table dataTable>
                    <caption>Respiration rate, breaths per minute</caption>
                    <thead>
                        <tr><th scope="col">Time</th><th scope="col">Rate</th><th scope="col">Flag</th></tr>
                    </thead>
                    <tbody>
                        @for (r of readings(); track r.time) {
                            <tr>
                                <th scope="row"><time [attr.datetime]="r.time">{{ r.time }}</time></th>
                                <td>{{ r.rate }}</td>
                                <td>{{ r.flag ?? "None" }}</td>
                            </tr>
                        }
                    </tbody>
                </table>
            </lily-line-chart>

            <h2 id="dictated-heading">A dictated reading to review</h2>
            <section class="dictated-reading" aria-labelledby="dictated-heading">
                <p>Dictated at <time [attr.datetime]="dictatedAt">{{ dictatedAt }}</time> (a scripted, invented transcript):</p>
                <blockquote class="dictated-reading-transcript">
                    <p>“Respiration rate fifteen… fifty, breaths per minute.”</p>
                </blockquote>
                <fieldset class="radio-group">
                    <legend>Which rate was said?</legend>
                    @for (value of candidates; track value) {
                        <label>
                            <input
                                type="radio"
                                name="dictated-candidate"
                                [value]="value"
                                [checked]="draft() === value"
                                (change)="choose(value)"
                            />
                            {{ value }} breaths/min
                        </label>
                    }
                </fieldset>
                <p>
                    <label for="dictated-rate">Rate to add, breaths/min</label>
                    @if (draftError()) {
                        <span id="dictated-rate-error" class="error-message">{{ draftError() }}</span>
                    }
                    <input
                        #rateInput
                        id="dictated-rate"
                        class="text-input"
                        inputmode="numeric"
                        autocomplete="off"
                        [value]="draft()"
                        (input)="draft.set($any($event.target).value)"
                        [attr.aria-invalid]="draftError() ? 'true' : null"
                        [attr.aria-describedby]="draftError() ? 'dictated-rate-error' : null"
                    />
                </p>
                <p>
                    <button type="button" class="button" (click)="confirmDictation()">{{ confirmLabel() }}</button>
                    <button type="button" class="button" (click)="cancelDictation()">Cancel</button>
                </p>
                <p class="dictated-reading-status" role="status">{{ dictationStatus() }}</p>
            </section>

            <h2>A corrected result</h2>
            <p>
                Who follows up a corrected result is the service's decision; the page shows what the service supplies. Seeing,
                acknowledging and finishing the follow-up are three different things.
            </p>
            <section class="corrected-result" aria-label="Corrected potassium result">
                <p>
                    <lily-observation-view
                        label="Potassium"
                        value="4.8"
                        unit="mmol/L"
                        range="3.5–5.3"
                        interpretation="N"
                        status="corrected"
                        statusLabel="Corrected 14 Nov 2026, 16:40"
                        previousValue="6.1"
                        previousLabel="was 6.1 until 16:40"
                    />
                </p>
                <dl>
                    <div><dt>Sample collected</dt><dd><time datetime="2026-11-14T09:15">14 Nov 2026, 09:15</time></dd></div>
                    <div><dt>Amended</dt><dd><time datetime="2026-11-14T16:40">14 Nov 2026, 16:40</time></dd></div>
                    <div><dt>Responsible for follow-up</dt><dd>Ward 4B medical team (invented)</dd></div>
                    <div><dt>Seen</dt><dd>Yes, 14 Nov 2026, 16:52</dd></div>
                    <div><dt>Acknowledged</dt><dd>No</dd></div>
                    <div><dt>Follow-up</dt><dd>Not completed: review of the earlier treatment is open</dd></div>
                </dl>
            </section>
        </article>
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class ObservationsChartPage {
    private readonly injector = inject(Injector);
    private readonly rateInput = viewChild<ElementRef<HTMLInputElement>>("rateInput");
    readonly total = ALL.length;
    readonly dictatedAt = DICTATED_AT;
    readonly candidates = CANDIDATES;
    readonly shown = signal(5);
    // A dictated reading the person confirmed. Nothing reaches this list before Confirm.
    readonly added = signal<Reading[]>([]);
    readonly readings = computed(() =>
        [...ALL.slice(0, this.shown()), ...this.added()].sort(
            (a, b) => minutes(a.time) - minutes(b.time),
        ),
    );
    readonly latest = computed(() => this.readings()[this.readings().length - 1]);
    readonly plotted = computed(() =>
        this.readings().map((r) => ({ time: r.time, x: timeToX(r.time), y: rateToY(r.rate) })),
    );
    readonly points = computed(() =>
        this.plotted()
            .map((p) => `${p.x},${p.y}`)
            .join(" "),
    );
    readonly chartLabel = computed(() => {
        const first = this.readings()[0];
        const latest = this.latest();
        return `Respiration rate, ${first.rate} breaths per minute at ${first.time}, ${latest.rate} at ${latest.time}`;
    });

    readonly draft = signal("");
    readonly draftError = signal("");
    readonly dictationStatus = signal("");
    readonly reviewed = computed(() =>
        /^\d{1,3}$/.test(this.draft().trim()) ? Number(this.draft().trim()) : undefined,
    );
    readonly confirmLabel = computed(() => {
        const r = this.reviewed();
        return r === undefined
            ? "Confirm the reading"
            : `Confirm ${r} breaths/min at ${DICTATED_AT}`;
    });

    choose(value: string) {
        this.draft.set(value);
        this.draftError.set("");
    }

    cancelDictation() {
        this.draft.set("");
        this.draftError.set("");
        this.dictationStatus.set("Dictated reading discarded; the chart is unchanged");
    }

    confirmDictation() {
        const reviewed = this.reviewed();
        if (reviewed === undefined || reviewed < 1) {
            this.draftError.set(
                "Choose what was said, or type the rate as a whole number of breaths per minute",
            );
            this.dictationStatus.set("");
            afterNextRender(() => this.rateInput()?.nativeElement.focus(), {
                injector: this.injector,
            });
            return;
        }
        const high = reviewed > 20;
        const low = reviewed < 12;
        this.added.update((list) => [
            ...list,
            {
                time: DICTATED_AT,
                rate: reviewed,
                code: high ? "H" : low ? "L" : "N",
                flag: high ? "High" : low ? "Low" : undefined,
            },
        ]);
        this.dictationStatus.set(`Added ${reviewed} breaths/min at ${DICTATED_AT}`);
        this.draft.set("");
        this.draftError.set("");
    }
}
