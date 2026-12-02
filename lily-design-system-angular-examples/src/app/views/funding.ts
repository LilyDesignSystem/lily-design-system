import { ChangeDetectionStrategy, Component, OnInit, signal } from "@angular/core";
import { BackLink } from "../components/BackLink";
import { BarChart } from "../components/BarChart";
import { HorizontalScroller } from "../components/HorizontalScroller";
import { balance, money, type Pledge } from "../lib/ledger";

// A funding ledger and a grant evidence page (tasks.md P54-T8), ported from the SvelteKit reference as in the React app. An
// invented charity. A pledge keeps its original currency, its schedule, and what has been received and is outstanding, computed
// from the payments (lib/ledger.ts, shared/ledger.ts). Grants recommended, awarded and disbursed are three columns and are never
// added together. A modelled estimate carries its model version, its units and its uncertainty in the chart's name, the table
// and the download alike. e2e/funding.spec.ts checks it.

const locale = "en-GB";
const PLEDGES: Pledge[] = [
    {
        donor: "A Foundation (invented)",
        pledged: { currency: "EUR", minor: 10000 },
        schedule: "Four quarterly payments of €25",
        payments: [{ on: "2026-10-01", amount: { currency: "EUR", minor: 2500 } }],
    },
    {
        donor: "B Trust (invented)",
        pledged: { currency: "GBP", minor: 50000 },
        schedule: "One payment",
        payments: [],
    },
];
type Grant = {
    project: string;
    currency: string;
    recommended?: number;
    awarded?: number;
    disbursed?: number;
};
const GRANTS: Grant[] = [
    {
        project: "Reading club (invented)",
        currency: "GBP",
        recommended: 300000,
        awarded: 300000,
        disbursed: 150000,
    },
    { project: "Winter warm space (invented)", currency: "GBP", recommended: 200000 },
];
const cell = (minor: number | undefined, currency: string, none: string) =>
    minor === undefined ? none : money({ currency, minor }, locale);

// A modelled estimate: never a count. Its version, units and interval travel with it.
const ESTIMATE = {
    what: "Children reached by the reading club by the end of 2027",
    units: "children",
    model: "Reach model version 2.1 (invented), run 20 November 2026",
    central: 1200,
    low: 900,
    high: 1600,
    interval: "80% interval",
};
const n = new Intl.NumberFormat(locale);
const x = (v: number) => 10 + (v / 2000) * 280;

@Component({
    selector: "lily-funding-page",
    standalone: true,
    imports: [BackLink, BarChart, HorizontalScroller],
    template: `
        <article class="page-wrapper">
            <lily-back-link href="/">Back to examples</lily-back-link>
            <h1>Funding</h1>
            <p>An invented charity's funding. Amounts stay in the currency they were given in.</p>

            <h2>Pledges</h2>
            <lily-horizontal-scroller label="Pledges, scrolls sideways">
                <table class="funding-pledges">
                    <caption>Pledges, in their original currency</caption>
                    <thead>
                        <tr>
                            <th scope="col">Donor</th>
                            <th scope="col">Pledged</th>
                            <th scope="col">Schedule</th>
                            <th scope="col">Received</th>
                            <th scope="col">Outstanding</th>
                        </tr>
                    </thead>
                    <tbody>
                        @for (p of pledges; track p.donor) {
                            <tr>
                                <th scope="row">{{ p.donor }}</th>
                                <td>{{ p.pledged }}</td>
                                <td>{{ p.schedule }}</td>
                                <td>{{ p.received }}</td>
                                <td>{{ p.outstanding }}</td>
                            </tr>
                        }
                    </tbody>
                </table>
            </lily-horizontal-scroller>

            <h2>Grants</h2>
            <p>Recommended, awarded and paid out are different stages, so they are never added together.</p>
            <lily-horizontal-scroller label="Grants, scrolls sideways">
                <table class="funding-grants">
                    <caption>Grants by stage</caption>
                    <thead>
                        <tr>
                            <th scope="col">Project</th>
                            <th scope="col">Recommended</th>
                            <th scope="col">Awarded</th>
                            <th scope="col">Paid out</th>
                        </tr>
                    </thead>
                    <tbody>
                        @for (g of grants; track g.project) {
                            <tr>
                                <th scope="row">{{ g.project }}</th>
                                <td>{{ g.recommended }}</td>
                                <td>{{ g.awarded }}</td>
                                <td>{{ g.disbursed }}</td>
                            </tr>
                        }
                    </tbody>
                </table>
            </lily-horizontal-scroller>

            <h2>A modelled estimate</h2>
            <lily-bar-chart [label]="estimateWords">
                <svg viewBox="0 0 300 60" width="100%" aria-hidden="true">
                    <rect x="10" y="20" [attr.width]="bar.central - 10" height="16" fill="currentColor" opacity="0.4" />
                    <line [attr.x1]="bar.low" [attr.x2]="bar.high" y1="28" y2="28" stroke="currentColor" stroke-width="2" />
                    <line [attr.x1]="bar.low" [attr.x2]="bar.low" y1="20" y2="36" stroke="currentColor" stroke-width="2" />
                    <line [attr.x1]="bar.high" [attr.x2]="bar.high" y1="20" y2="36" stroke="currentColor" stroke-width="2" />
                    <text x="10" y="54" font-size="10" fill="currentColor">
                        Estimate, {{ estimate.units }}; bar {{ estimate.interval }}
                    </text>
                </svg>
                <table dataTable class="funding-estimate">
                    <caption>{{ estimate.what }}: a modelled estimate, not a count</caption>
                    <tbody>
                        <tr>
                            <th scope="row">Central estimate</th>
                            <td>{{ fmt(estimate.central) }} {{ estimate.units }}</td>
                        </tr>
                        <tr>
                            <th scope="row">{{ estimate.interval }}</th>
                            <td>{{ fmt(estimate.low) }} to {{ fmt(estimate.high) }} {{ estimate.units }}</td>
                        </tr>
                        <tr>
                            <th scope="row">Model</th>
                            <td>{{ estimate.model }}</td>
                        </tr>
                    </tbody>
                </table>
            </lily-bar-chart>
            <p>
                <button type="button" class="button" [disabled]="!ready()" (click)="download()">
                    Download the estimate as CSV
                </button>
            </p>
        </article>
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class FundingPage implements OnInit {
    readonly estimate = ESTIMATE;
    readonly fmt = (v: number) => n.format(v);
    readonly estimateWords = `${ESTIMATE.what}: an estimate of ${n.format(ESTIMATE.central)} ${ESTIMATE.units} (${ESTIMATE.interval} ${n.format(ESTIMATE.low)} to ${n.format(ESTIMATE.high)}), ${ESTIMATE.model}`;
    readonly bar = { central: x(ESTIMATE.central), low: x(ESTIMATE.low), high: x(ESTIMATE.high) };
    readonly pledges = PLEDGES.map((p) => {
        const b = balance(p);
        return {
            donor: p.donor,
            pledged: money(p.pledged, locale),
            schedule: p.schedule,
            received: money(b.received, locale),
            outstanding:
                money(b.outstanding, locale) +
                (b.overpaid ? `; overpaid by ${money(b.overpaid, locale)}` : ""),
        };
    });
    readonly grants = GRANTS.map((g) => ({
        project: g.project,
        recommended: cell(g.recommended, g.currency, "Not recommended"),
        awarded: cell(g.awarded, g.currency, "Not awarded yet"),
        disbursed: cell(g.disbursed, g.currency, "Nothing paid out yet"),
    }));
    // The download needs the page's script, so its button waits for it.
    readonly ready = signal(false);

    ngOnInit() {
        if (typeof window !== "undefined") this.ready.set(true);
    }

    download() {
        const row = [
            ESTIMATE.what,
            ESTIMATE.units,
            ESTIMATE.model,
            ESTIMATE.central,
            ESTIMATE.low,
            ESTIMATE.high,
            ESTIMATE.interval,
        ]
            .map((v) =>
                /[",]/.test(String(v)) ? `"${String(v).replaceAll('"', '""')}"` : String(v),
            )
            .join(",");
        const csv = "measure,units,model,central,low,high,interval\n" + row + "\n";
        const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
        const a = document.createElement("a");
        a.href = url;
        a.download = "reading-club-estimate.csv";
        a.click();
        URL.revokeObjectURL(url);
    }
}
