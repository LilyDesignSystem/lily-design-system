import type { JSX } from "@solidjs/web";
import { For } from "solid-js";
import { BackLink, BarChart, HorizontalScroller } from "@lilydesignsystem/solid-headless";
import { balance, money, type Pledge } from "../lib/ledger";

// A funding ledger and a grant evidence page (tasks.md P54-T8), ported from the SvelteKit reference as in the React app. An
// invented charity. A pledge keeps its original currency, its schedule, and what has been received and is outstanding, computed
// from the payments (lib/ledger.ts, shared/ledger.ts). Grants recommended, awarded and disbursed are three columns and are never
// added together. A modelled estimate carries its model version, its units and its uncertainty in the chart's name, the table and
// the download alike. This app renders in the browser only, so nothing waits for hydration. e2e/funding.spec.ts checks it.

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
const estimateWords = `${ESTIMATE.what}: an estimate of ${n.format(ESTIMATE.central)} ${ESTIMATE.units} (${ESTIMATE.interval} ${n.format(ESTIMATE.low)} to ${n.format(ESTIMATE.high)}), ${ESTIMATE.model}`;

function download() {
    const row = [
        ESTIMATE.what,
        ESTIMATE.units,
        ESTIMATE.model,
        ESTIMATE.central,
        ESTIMATE.low,
        ESTIMATE.high,
        ESTIMATE.interval,
    ]
        .map((v) => (/[",]/.test(String(v)) ? `"${String(v).replaceAll('"', '""')}"` : String(v)))
        .join(",");
    const url = URL.createObjectURL(
        new Blob(["measure,units,model,central,low,high,interval\n" + row + "\n"], {
            type: "text/csv",
        }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = "reading-club-estimate.csv";
    a.click();
    URL.revokeObjectURL(url);
}
const x = (v: number) => 10 + (v / 2000) * 280;

export default function Funding(): JSX.Element {
    return (
        <main class="page-wrapper">
            <BackLink href="/">Back to examples</BackLink>
            <h1>Funding</h1>
            <p>An invented charity's funding. Amounts stay in the currency they were given in.</p>

            <h2>Pledges</h2>
            <HorizontalScroller label="Pledges, scrolls sideways">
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
                        <For each={PLEDGES}>
                            {(p) => {
                                const b = balance(p);
                                return (
                                    <tr>
                                        <th scope="row">{p.donor}</th>
                                        <td>{money(p.pledged, locale)}</td>
                                        <td>{p.schedule}</td>
                                        <td>{money(b.received, locale)}</td>
                                        <td>
                                            {money(b.outstanding, locale)}
                                            {b.overpaid
                                                ? `; overpaid by ${money(b.overpaid, locale)}`
                                                : ""}
                                        </td>
                                    </tr>
                                );
                            }}
                        </For>
                    </tbody>
                </table>
            </HorizontalScroller>

            <h2>Grants</h2>
            <p>
                Recommended, awarded and paid out are different stages, so they are never added
                together.
            </p>
            <HorizontalScroller label="Grants, scrolls sideways">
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
                        <For each={GRANTS}>
                            {(g) => (
                                <tr>
                                    <th scope="row">{g.project}</th>
                                    <td>{cell(g.recommended, g.currency, "Not recommended")}</td>
                                    <td>{cell(g.awarded, g.currency, "Not awarded yet")}</td>
                                    <td>{cell(g.disbursed, g.currency, "Nothing paid out yet")}</td>
                                </tr>
                            )}
                        </For>
                    </tbody>
                </table>
            </HorizontalScroller>

            <h2>A modelled estimate</h2>
            <BarChart
                label={estimateWords}
                dataTable={
                    <table class="funding-estimate">
                        <caption>{ESTIMATE.what}: a modelled estimate, not a count</caption>
                        <tbody>
                            <tr>
                                <th scope="row">Central estimate</th>
                                <td>
                                    {n.format(ESTIMATE.central)} {ESTIMATE.units}
                                </td>
                            </tr>
                            <tr>
                                <th scope="row">{ESTIMATE.interval}</th>
                                <td>
                                    {n.format(ESTIMATE.low)} to {n.format(ESTIMATE.high)}{" "}
                                    {ESTIMATE.units}
                                </td>
                            </tr>
                            <tr>
                                <th scope="row">Model</th>
                                <td>{ESTIMATE.model}</td>
                            </tr>
                        </tbody>
                    </table>
                }
            >
                <svg
                    viewBox="0 0 300 60"
                    width="100%"
                    aria-hidden="true"
                >
                    <rect
                        x="10"
                        y="20"
                        width={x(ESTIMATE.central) - 10}
                        height="16"
                        fill="currentColor"
                        opacity="0.4"
                    />
                    <line
                        x1={x(ESTIMATE.low)}
                        x2={x(ESTIMATE.high)}
                        y1="28"
                        y2="28"
                        stroke="currentColor"
                        stroke-width="2"
                    />
                    <line
                        x1={x(ESTIMATE.low)}
                        x2={x(ESTIMATE.low)}
                        y1="20"
                        y2="36"
                        stroke="currentColor"
                        stroke-width="2"
                    />
                    <line
                        x1={x(ESTIMATE.high)}
                        x2={x(ESTIMATE.high)}
                        y1="20"
                        y2="36"
                        stroke="currentColor"
                        stroke-width="2"
                    />
                    <text
                        x="10"
                        y="54"
                        font-size="10"
                        fill="currentColor"
                    >
                        Estimate, {ESTIMATE.units}; bar {ESTIMATE.interval}
                    </text>
                </svg>
            </BarChart>
            <p>
                <button
                    type="button"
                    class="button"
                    onClick={download}
                >
                    Download the estimate as CSV
                </button>
            </p>
        </main>
    );
}
