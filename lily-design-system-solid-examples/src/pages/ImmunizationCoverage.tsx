import type { JSX } from "@solidjs/web";
import { For, Show, createSignal } from "solid-js";
import { BackLink, BarChart, HorizontalScroller } from "@lilydesignsystem/solid-headless";
import { publish, total, toCsv, RAW_REPORTS, SUPPRESS_BELOW, type Cell } from "../lib/coverage";

// A population indicator with a denominator to inspect (tasks.md P53-T4), ported from the SvelteKit reference as in the React app:
// an invented district immunization coverage report. The definition, source, period, geography, completeness and last update sit
// beside the chart, with the inputs in a table. Zero reported, a missing report, a zero denominator and a suppressed cell are four
// different things, said in words; suppression is applied in lib/coverage.ts (shared/coverage.ts) before anything is shown, so a
// suppressed district has no numbers in the table, the total, the export or the drill-down. The named follow-up list is shown only
// to a role allowed to see that district. e2e/immunization-coverage.spec.ts checks it.

const locale = "en-GB";
const pct = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 0 });
const cells: Cell[] = RAW_REPORTS.map(publish);
const sum = total(cells);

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

// The source of an estimated target group, or "" when the target group is a register count.
const sourceOf = (c: Cell) =>
    c.kind === "coverage" && c.denominator.estimated ? c.denominator.source : "";

const BAR = 22;
const chartLabel = `MMR dose 1 coverage by district: ${cells.map((c) => `${c.district} ${words(c)}`).join("; ")}`;

function download() {
    const url = URL.createObjectURL(new Blob([toCsv(cells)], { type: "text/csv" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "immunization-coverage.csv";
    a.click();
    URL.revokeObjectURL(url);
}

export default function ImmunizationCoverage(): JSX.Element {
    const [role, setRole] = createSignal<RoleKey>("analyst");
    const [selected, setSelected] = createSignal<string | null>(null);
    let detailHeading: HTMLHeadingElement | undefined;
    const chosen = () => cells.find((c) => c.district === selected());

    // Focus moves to the drill-down's heading each time a district is chosen.
    function choose(district: string) {
        setSelected(district);
        setTimeout(() => detailHeading?.focus());
    }

    return (
        <main class="page-wrapper">
            <BackLink href="/">Back to examples</BackLink>
            <h1>Immunization coverage</h1>
            <p>An invented district report. Every figure, place and child is made up.</p>

            <h2>About this indicator</h2>
            <dl class="coverage-definition">
                <div>
                    <dt>Definition</dt>
                    <dd>
                        Children aged 12 to 23 months who have had MMR dose 1, divided by all
                        children aged 12 to 23 months
                    </dd>
                </div>
                <div>
                    <dt>Source</dt>
                    <dd>District immunization registers (invented)</dd>
                </div>
                <div>
                    <dt>Period</dt>
                    <dd>1 July to 30 September 2026</dd>
                </div>
                <div>
                    <dt>Geography</dt>
                    <dd>Six districts of an invented region</dd>
                </div>
                <div>
                    <dt>Completeness</dt>
                    <dd>5 of 6 districts reported</dd>
                </div>
                <div>
                    <dt>Last update</dt>
                    <dd>
                        <time datetime="2026-11-28">28 November 2026</time>
                    </dd>
                </div>
            </dl>

            <BarChart
                label={chartLabel}
                dataTable={
                    <HorizontalScroller label="Coverage by district, scrolls sideways">
                        <table>
                            <caption>
                                MMR dose 1 coverage by district, July to September 2026
                            </caption>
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
                                <For each={cells}>
                                    {(c) => (
                                        <tr data-kind={c.kind}>
                                            <th scope="row">{c.district}</th>
                                            <Show
                                                when={c.kind === "coverage" ? c : null}
                                                fallback={<td colspan={3}>{words(c)}</td>}
                                            >
                                                {(cov) => (
                                                    <>
                                                        <td>{cov().numerator}</td>
                                                        <td>
                                                            {cov().denominator.value}
                                                            <Show when={sourceOf(c)}>
                                                                {(source) => (
                                                                    <>
                                                                        <br />
                                                                        <span class="coverage-estimate">
                                                                            Estimated: {source()}
                                                                        </span>
                                                                    </>
                                                                )}
                                                            </Show>
                                                        </td>
                                                        <td>{pct.format(cov().percent)}</td>
                                                    </>
                                                )}
                                            </Show>
                                            <td>
                                                <button
                                                    type="button"
                                                    class="button"
                                                    onClick={() => choose(c.district)}
                                                >
                                                    Details for {c.district}
                                                </button>
                                            </td>
                                        </tr>
                                    )}
                                </For>
                            </tbody>
                            <tfoot>
                                <tr>
                                    <th scope="row">Total of districts with a figure</th>
                                    <td>{sum.numerator}</td>
                                    <td>
                                        {sum.denominator}
                                        <Show when={sum.estimated}>
                                            <br />
                                            <span class="coverage-estimate">
                                                Includes an estimate
                                            </span>
                                        </Show>
                                    </td>
                                    <td>
                                        {sum.percent === undefined
                                            ? "Not calculated"
                                            : pct.format(sum.percent)}
                                    </td>
                                    <td>Leaves out {sum.excluded.join(", ")}</td>
                                </tr>
                            </tfoot>
                        </table>
                    </HorizontalScroller>
                }
            >
                <svg
                    viewBox={`0 0 320 ${cells.length * BAR + 10}`}
                    width="100%"
                    aria-hidden="true"
                >
                    <For each={cells}>
                        {(c, i) => (
                            <g>
                                <text
                                    x="0"
                                    y={i() * BAR + 16}
                                    font-size="11"
                                    fill="currentColor"
                                >
                                    {c.district}
                                </text>
                                <Show
                                    when={c.kind === "coverage" ? c : null}
                                    fallback={
                                        <text
                                            x="60"
                                            y={i() * BAR + 16}
                                            font-size="11"
                                            fill="currentColor"
                                            font-style="italic"
                                        >
                                            {c.kind === "missing"
                                                ? "no report"
                                                : c.kind === "suppressed"
                                                  ? "suppressed"
                                                  : "not calculated"}
                                        </text>
                                    }
                                >
                                    {(cov) => (
                                        <>
                                            <rect
                                                x="60"
                                                y={i() * BAR + 5}
                                                width={Math.max(1, cov().percent * 200)}
                                                height="14"
                                                fill="currentColor"
                                                data-district={c.district}
                                            />
                                            <text
                                                x={66 + cov().percent * 200}
                                                y={i() * BAR + 16}
                                                font-size="11"
                                                fill="currentColor"
                                            >
                                                {pct.format(cov().percent)}
                                            </text>
                                        </>
                                    )}
                                </Show>
                            </g>
                        )}
                    </For>
                </svg>
            </BarChart>

            <p>
                <button
                    type="button"
                    class="button"
                    onClick={download}
                >
                    Download the table as CSV
                </button>
            </p>

            <p>
                <label for="coverage-role">Viewing as</label>
                <select
                    id="coverage-role"
                    class="select"
                    value={role()}
                    onChange={(e) => setRole(e.currentTarget.value as RoleKey)}
                >
                    <For each={Object.entries(ROLES)}>
                        {([value, r]) => <option value={value}>{r.name}</option>}
                    </For>
                </select>
            </p>

            <Show when={chosen()}>
                {(c) => (
                    <section
                        class="coverage-detail"
                        aria-labelledby="coverage-detail-heading"
                    >
                        <h2
                            id="coverage-detail-heading"
                            tabindex="-1"
                            ref={(el) => (detailHeading = el)}
                        >
                            {c().district}
                        </h2>
                        <p class="coverage-detail-figure">{words(c())}</p>
                        <Show when={sourceOf(c())}>
                            {(source) => (
                                <p>
                                    The target group is an estimate from the {source()}, not a
                                    register count.
                                </p>
                            )}
                        </Show>
                        <h3>Children to follow up</h3>
                        <Show
                            when={c().kind !== "suppressed"}
                            fallback={
                                <p>Not shown: the figures for this district are suppressed.</p>
                            }
                        >
                            <Show
                                when={ROLES[role()].districts.includes(c().district)}
                                fallback={
                                    <p>
                                        Your role cannot see named follow-up lists for{" "}
                                        {c().district}.
                                    </p>
                                }
                            >
                                <Show
                                    when={(FOLLOW_UP[c().district] ?? []).length > 0}
                                    fallback={<p>No children to follow up.</p>}
                                >
                                    <ul class="coverage-follow-up">
                                        <For each={FOLLOW_UP[c().district]}>
                                            {(child) => <li>{child}</li>}
                                        </For>
                                    </ul>
                                </Show>
                            </Show>
                        </Show>
                    </section>
                )}
            </Show>
        </main>
    );
}
