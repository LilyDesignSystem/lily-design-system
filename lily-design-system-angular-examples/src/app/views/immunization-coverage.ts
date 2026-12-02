import {
    ChangeDetectionStrategy,
    Component,
    ElementRef,
    Injector,
    OnInit,
    afterNextRender,
    computed,
    inject,
    signal,
    viewChild,
} from "@angular/core";
import { BackLink } from "../components/BackLink";
import { BarChart } from "../components/BarChart";
import { HorizontalScroller } from "../components/HorizontalScroller";
import { publish, total, toCsv, RAW_REPORTS, SUPPRESS_BELOW, type Cell } from "../lib/coverage";

// A population indicator with a denominator to inspect (tasks.md P53-T4), ported from the SvelteKit reference as in the React app:
// an invented district immunization coverage report. The definition, source, period, geography, completeness and last update sit
// beside the chart, with the inputs in a table. Zero reported, a missing report, a zero denominator and a suppressed cell are four
// different things, said in words; suppression is applied in lib/coverage.ts (shared/coverage.ts) before anything is shown, so a
// suppressed district has no numbers in the table, the total, the export or the drill-down. The named follow-up list is shown only
// to a role allowed to see that district. e2e/immunization-coverage.spec.ts checks it.

const locale = "en-GB";
const pct = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 0 });
const CELLS: Cell[] = RAW_REPORTS.map(publish);
const SUM = total(CELLS);

// What a cell says, in words, in the table, the chart's description and the drill-down alike.
function words(c: Cell): string {
    switch (c.kind) {
        case "coverage":
            return `${pct.format(c.percent)} (${c.numerator} of ${c.denominator.value}${c.denominator.estimated ? ", estimated" : ""})`;
        case "zero-denominator":
            return "Not calculated: no children in the target group";
        case "missing":
            return "No report received";
        case "suppressed":
            return `Suppressed: fewer than ${SUPPRESS_BELOW} children`;
    }
}

// Invented follow-up lists, by district; only a role allowed to see a district gets its names.
const FOLLOW_UP: Record<string, string[]> = {
    North: ["Child A (invented), due MMR dose 1", "Child B (invented), due DTP dose 3"],
    East: ["Child C (invented), due MMR dose 2"],
};
const ROLES = {
    analyst: { name: "Regional analyst", districts: [] as string[] },
    north: { name: "North district nurse", districts: ["North"] },
};
type RoleKey = keyof typeof ROLES;

const BAR = 22;
// Each row as the template shows it, worked out once.
const ROWS = CELLS.map((c, i) => ({
    district: c.district,
    kind: c.kind,
    words: words(c),
    numerator: c.kind === "coverage" ? c.numerator : null,
    denominator: c.kind === "coverage" ? c.denominator.value : null,
    estimate:
        c.kind === "coverage" && c.denominator.estimated
            ? `Estimated: ${c.denominator.source}`
            : "",
    source: c.kind === "coverage" && c.denominator.estimated ? c.denominator.source : "",
    percent: c.kind === "coverage" ? pct.format(c.percent) : "",
    // The bar and its label, for coverage; the blank's word otherwise.
    y: i * BAR,
    width: c.kind === "coverage" ? Math.max(1, c.percent * 200) : 0,
    labelX: c.kind === "coverage" ? 66 + c.percent * 200 : 60,
    blank:
        c.kind === "missing"
            ? "no report"
            : c.kind === "suppressed"
              ? "suppressed"
              : "not calculated",
}));
type Row = (typeof ROWS)[number];

@Component({
    selector: "lily-immunization-coverage-page",
    standalone: true,
    imports: [BackLink, BarChart, HorizontalScroller],
    template: `
        <article class="page-wrapper">
            <lily-back-link href="/">Back to examples</lily-back-link>
            <h1>Immunization coverage</h1>
            <p>An invented district report. Every figure, place and child is made up.</p>

            <h2>About this indicator</h2>
            <dl class="coverage-definition">
                <div>
                    <dt>Definition</dt>
                    <dd>Children aged 12 to 23 months who have had MMR dose 1, divided by all children aged 12 to 23 months</dd>
                </div>
                <div><dt>Source</dt><dd>District immunization registers (invented)</dd></div>
                <div><dt>Period</dt><dd>1 July to 30 September 2026</dd></div>
                <div><dt>Geography</dt><dd>Six districts of an invented region</dd></div>
                <div><dt>Completeness</dt><dd>5 of 6 districts reported</dd></div>
                <div><dt>Last update</dt><dd><time datetime="2026-11-28">28 November 2026</time></dd></div>
            </dl>

            <lily-bar-chart [label]="chartLabel">
                <svg [attr.viewBox]="viewBox" width="100%" aria-hidden="true">
                    @for (r of rows; track r.district) {
                        <g>
                            <text x="0" [attr.y]="r.y + 16" font-size="11" fill="currentColor">{{ r.district }}</text>
                            @if (r.kind === "coverage") {
                                <rect x="60" [attr.y]="r.y + 5" [attr.width]="r.width" height="14" fill="currentColor" [attr.data-district]="r.district" />
                                <text [attr.x]="r.labelX" [attr.y]="r.y + 16" font-size="11" fill="currentColor">{{ r.percent }}</text>
                            } @else {
                                <text x="60" [attr.y]="r.y + 16" font-size="11" fill="currentColor" font-style="italic">{{ r.blank }}</text>
                            }
                        </g>
                    }
                </svg>
                <lily-horizontal-scroller dataTable label="Coverage by district, scrolls sideways">
                    <table>
                        <caption>MMR dose 1 coverage by district, July to September 2026</caption>
                        <thead>
                            <tr>
                                <th scope="col">District</th>
                                <th scope="col">Vaccinated</th>
                                <th scope="col">Target group</th>
                                <th scope="col">Coverage</th>
                                <th scope="col">Details</th>
                            </tr>
                        </thead>
                        <tbody>
                            @for (r of rows; track r.district) {
                                <tr [attr.data-kind]="r.kind">
                                    <th scope="row">{{ r.district }}</th>
                                    @if (r.kind === "coverage") {
                                        <td>{{ r.numerator }}</td>
                                        <td>
                                            {{ r.denominator }}
                                            @if (r.estimate) {
                                                <br /><span class="coverage-estimate">{{ r.estimate }}</span>
                                            }
                                        </td>
                                        <td>{{ r.percent }}</td>
                                    } @else {
                                        <td colspan="3">{{ r.words }}</td>
                                    }
                                    <td>
                                        <button type="button" class="button" [disabled]="!ready()" (click)="choose(r.district)">
                                            Details for {{ r.district }}
                                        </button>
                                    </td>
                                </tr>
                            }
                        </tbody>
                        <tfoot>
                            <tr>
                                <th scope="row">Total of districts with a figure</th>
                                <td>{{ sum.numerator }}</td>
                                <td>
                                    {{ sum.denominator }}
                                    @if (sum.estimated) {
                                        <br /><span class="coverage-estimate">Includes an estimate</span>
                                    }
                                </td>
                                <td>{{ sumPercent }}</td>
                                <td>Leaves out {{ sum.excluded.join(", ") }}</td>
                            </tr>
                        </tfoot>
                    </table>
                </lily-horizontal-scroller>
            </lily-bar-chart>

            <p><button type="button" class="button" [disabled]="!ready()" (click)="download()">Download the table as CSV</button></p>

            <p>
                <label for="coverage-role">Viewing as</label>
                <select id="coverage-role" class="select" (change)="role.set($any($event.target).value)">
                    @for (r of roleList; track r[0]) {
                        <option [value]="r[0]" [selected]="role() === r[0]">{{ r[1].name }}</option>
                    }
                </select>
            </p>

            @if (chosen(); as c) {
                <section class="coverage-detail" aria-labelledby="coverage-detail-heading">
                    <h2 id="coverage-detail-heading" tabindex="-1" #detailHeading>{{ c.district }}</h2>
                    <p class="coverage-detail-figure">{{ c.words }}</p>
                    @if (c.source) {
                        <p>The target group is an estimate from the {{ c.source }}, not a register count.</p>
                    }
                    <h3>Children to follow up</h3>
                    @if (c.kind === "suppressed") {
                        <p>Not shown: the figures for this district are suppressed.</p>
                    } @else if (!canSee(c.district)) {
                        <p>Your role cannot see named follow-up lists for {{ c.district }}.</p>
                    } @else if (followUp(c.district).length === 0) {
                        <p>No children to follow up.</p>
                    } @else {
                        <ul class="coverage-follow-up">
                            @for (child of followUp(c.district); track child) {
                                <li>{{ child }}</li>
                            }
                        </ul>
                    }
                </section>
            }
        </article>
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class ImmunizationCoveragePage implements OnInit {
    private readonly injector = inject(Injector);
    private readonly detailHeading = viewChild<ElementRef<HTMLHeadingElement>>("detailHeading");
    readonly rows = ROWS;
    readonly sum = SUM;
    readonly sumPercent = SUM.percent === undefined ? "Not calculated" : pct.format(SUM.percent);
    readonly viewBox = `0 0 320 ${CELLS.length * BAR + 10}`;
    readonly chartLabel = `MMR dose 1 coverage by district: ${CELLS.map((c) => `${c.district} ${words(c)}`).join("; ")}`;
    readonly roleList = Object.entries(ROLES) as [RoleKey, (typeof ROLES)[RoleKey]][];
    readonly ready = signal(false);
    readonly role = signal<RoleKey>("analyst");
    readonly selected = signal<string | null>(null);
    readonly chosen = computed<Row | undefined>(() =>
        ROWS.find((r) => r.district === this.selected()),
    );

    ngOnInit() {
        if (typeof window !== "undefined") this.ready.set(true);
    }

    canSee(district: string) {
        return ROLES[this.role()].districts.includes(district);
    }

    followUp(district: string) {
        return FOLLOW_UP[district] ?? [];
    }

    // Focus moves to the drill-down's heading each time a district is chosen.
    choose(district: string) {
        this.selected.set(district);
        afterNextRender(() => this.detailHeading()?.nativeElement.focus(), {
            injector: this.injector,
        });
    }

    download() {
        const url = URL.createObjectURL(new Blob([toCsv(CELLS)], { type: "text/csv" }));
        const a = document.createElement("a");
        a.href = url;
        a.download = "immunization-coverage.csv";
        a.click();
        URL.revokeObjectURL(url);
    }
}
