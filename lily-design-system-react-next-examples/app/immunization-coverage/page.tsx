"use client";

// A population indicator with a denominator to inspect (tasks.md P53-T4), ported from the SvelteKit reference: an invented
// district immunization coverage report. The definition, source, period, geography, completeness and last update sit beside the
// chart, with the inputs in a table. Zero reported, a missing report, a zero denominator and a suppressed cell are four
// different things, said in words; suppression is applied in lib/coverage.ts (shared/coverage.ts) before anything is shown, so a
// suppressed district has no numbers in the table, the total, the export or the drill-down. The named follow-up list is shown
// only to a role allowed to see that district. e2e/immunization-coverage.spec.ts checks it.

import { useEffect, useRef, useState } from "react";
import BackLink from "@lily/BackLink";
import BarChart from "@lily/BarChart";
import HorizontalScroller from "@lily/HorizontalScroller";
import { publish, total, toCsv, RAW_REPORTS, SUPPRESS_BELOW, type Cell } from "@/lib/coverage";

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

export default function ImmunizationCoveragePage() {
    const [role, setRole] = useState<keyof typeof ROLES>("analyst");
    const [selected, setSelected] = useState<{ district: string; n: number } | null>(null);
    const detailHeading = useRef<HTMLHeadingElement>(null);
    const [ready, setReady] = useState(false);
    useEffect(() => setReady(true), []);
    const chosen = cells.find((c) => c.district === selected?.district);

    // Focus moves to the drill-down's heading each time a district is chosen.
    useEffect(() => {
        if (selected) detailHeading.current?.focus();
    }, [selected]);

    return (
        <main className="page-wrapper">
            <BackLink href="/">Back to examples</BackLink>
            <h1>Immunization coverage</h1>

            <p>An invented district report. Every figure, place and child is made up.</p>

            <h2>About this indicator</h2>
            <dl className="coverage-definition">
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
                        <time dateTime="2026-11-28">28 November 2026</time>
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
                                {cells.map((c) => (
                                    <tr
                                        key={c.district}
                                        data-kind={c.kind}
                                    >
                                        <th scope="row">{c.district}</th>
                                        {c.kind === "coverage" ? (
                                            <>
                                                <td>{c.numerator}</td>
                                                <td>
                                                    {c.denominator.value}
                                                    {c.denominator.estimated && (
                                                        <>
                                                            <br />
                                                            <span className="coverage-estimate">
                                                                Estimated: {c.denominator.source}
                                                            </span>
                                                        </>
                                                    )}
                                                </td>
                                                <td>{pct.format(c.percent)}</td>
                                            </>
                                        ) : (
                                            <td colSpan={3}>{words(c)}</td>
                                        )}
                                        <td>
                                            <button
                                                type="button"
                                                className="button"
                                                disabled={!ready}
                                                onClick={() =>
                                                    setSelected((was) => ({
                                                        district: c.district,
                                                        n: (was?.n ?? 0) + 1,
                                                    }))
                                                }
                                            >
                                                Details for {c.district}
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                            <tfoot>
                                <tr>
                                    <th scope="row">Total of districts with a figure</th>
                                    <td>{sum.numerator}</td>
                                    <td>
                                        {sum.denominator}
                                        {sum.estimated && (
                                            <>
                                                <br />
                                                <span className="coverage-estimate">
                                                    Includes an estimate
                                                </span>
                                            </>
                                        )}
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
                    {cells.map((c, i) => (
                        <g key={c.district}>
                            <text
                                x="0"
                                y={i * BAR + 16}
                                fontSize="11"
                                fill="currentColor"
                            >
                                {c.district}
                            </text>
                            {c.kind === "coverage" ? (
                                <>
                                    <rect
                                        x="60"
                                        y={i * BAR + 5}
                                        width={Math.max(1, c.percent * 200)}
                                        height="14"
                                        fill="currentColor"
                                        data-district={c.district}
                                    />
                                    <text
                                        x={66 + c.percent * 200}
                                        y={i * BAR + 16}
                                        fontSize="11"
                                        fill="currentColor"
                                    >
                                        {pct.format(c.percent)}
                                    </text>
                                </>
                            ) : (
                                <text
                                    x="60"
                                    y={i * BAR + 16}
                                    fontSize="11"
                                    fill="currentColor"
                                    fontStyle="italic"
                                >
                                    {c.kind === "missing"
                                        ? "no report"
                                        : c.kind === "suppressed"
                                          ? "suppressed"
                                          : "not calculated"}
                                </text>
                            )}
                        </g>
                    ))}
                </svg>
            </BarChart>

            <p>
                <button
                    type="button"
                    className="button"
                    disabled={!ready}
                    onClick={download}
                >
                    Download the table as CSV
                </button>
            </p>

            <p>
                <label htmlFor="coverage-role">Viewing as</label>
                <select
                    id="coverage-role"
                    className="select"
                    value={role}
                    onChange={(e) => setRole(e.currentTarget.value as keyof typeof ROLES)}
                >
                    {Object.entries(ROLES).map(([value, r]) => (
                        <option
                            key={value}
                            value={value}
                        >
                            {r.name}
                        </option>
                    ))}
                </select>
            </p>

            {chosen && (
                <section
                    className="coverage-detail"
                    aria-labelledby="coverage-detail-heading"
                >
                    <h2
                        id="coverage-detail-heading"
                        tabIndex={-1}
                        ref={detailHeading}
                    >
                        {chosen.district}
                    </h2>
                    <p className="coverage-detail-figure">{words(chosen)}</p>
                    {chosen.kind === "coverage" && chosen.denominator.estimated && (
                        <p>
                            The target group is an estimate from the {chosen.denominator.source},
                            not a register count.
                        </p>
                    )}
                    <h3>Children to follow up</h3>
                    {chosen.kind === "suppressed" ? (
                        <p>Not shown: the figures for this district are suppressed.</p>
                    ) : !ROLES[role].districts.includes(chosen.district) ? (
                        <p>Your role cannot see named follow-up lists for {chosen.district}.</p>
                    ) : (FOLLOW_UP[chosen.district] ?? []).length === 0 ? (
                        <p>No children to follow up.</p>
                    ) : (
                        <ul className="coverage-follow-up">
                            {FOLLOW_UP[chosen.district].map((child) => (
                                <li key={child}>{child}</li>
                            ))}
                        </ul>
                    )}
                </section>
            )}
        </main>
    );
}
