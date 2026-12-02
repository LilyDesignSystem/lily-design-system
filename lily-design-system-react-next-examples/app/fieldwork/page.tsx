"use client";

// A fieldworker's queue and a district population report (tasks.md P54-T5), ported from the SvelteKit reference. The queue shows
// each interview's state in words with its time: a draft, finalized on this device, received by the office, or returned for
// correction. The report counts only what the office has received, so interviews finalized offline leave it unchanged until they
// arrive. It shares lib/coverage.ts (shared/coverage.ts) with /immunization-coverage (P53-T4): the same publish step, so
// unavailable stays apart from zero, and a revised denominator shows its revision date. A table, no map tiles. Every figure is
// invented. e2e/fieldwork.spec.ts checks it.

import { useEffect, useState } from "react";
import BackLink from "@lily/BackLink";
import HorizontalScroller from "@lily/HorizontalScroller";
import { publish, type RawReport, type Cell } from "@/lib/coverage";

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
const queue: Interview[] = [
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

export default function FieldworkPage() {
    const [revised, setRevised] = useState(false);
    const [ready, setReady] = useState(false);
    useEffect(() => setReady(true), []);
    const cells: Cell[] = reportsFor(revised).map(publish);
    const north = cells[0];

    return (
        <main className="page-wrapper">
            <BackLink href="/">Back to examples</BackLink>
            <h1>Fieldwork</h1>
            <p>
                An invented household survey: one fieldworker&apos;s queue, and the district
                office&apos;s report.
            </p>

            <h2>Your interviews</h2>
            <p className="fieldwork-scope">On this device, offline since {at(LAST_SYNC)}.</p>
            <HorizontalScroller label="Interviews on this device, scrolls sideways">
                <table className="fieldwork-queue">
                    <caption>Interviews on this device</caption>
                    <thead>
                        <tr>
                            <th scope="col">Household</th>
                            <th scope="col">State</th>
                            <th scope="col">When</th>
                        </tr>
                    </thead>
                    <tbody>
                        {queue.map((q) => (
                            <tr
                                key={q.id}
                                data-state={q.state}
                            >
                                <th scope="row">{q.household}</th>
                                <td>
                                    {STATE_WORDS[q.state]}
                                    {q.note && `: ${q.note}`}
                                </td>
                                <td>
                                    <time dateTime={q.at}>{at(q.at)}</time>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </HorizontalScroller>

            <h2>District report</h2>
            <dl className="fieldwork-definition">
                <div>
                    <dt>Unit</dt>
                    <dd>Households</dd>
                </div>
                <div>
                    <dt>Indicator</dt>
                    <dd>Households with a bed net, of all households</dd>
                </div>
                <div>
                    <dt>Geography</dt>
                    <dd>Three districts of an invented region</dd>
                </div>
                <div>
                    <dt>Period</dt>
                    <dd>November 2026</dd>
                </div>
                <div>
                    <dt>Source</dt>
                    <dd>Interviews received by the district office (invented)</dd>
                </div>
                <div>
                    <dt>Last synchronization</dt>
                    <dd>
                        <time dateTime={LAST_SYNC}>{at(LAST_SYNC)}</time>; interviews finalized
                        since then are not counted
                    </dd>
                </div>
            </dl>
            <p>
                <label>
                    <input
                        type="checkbox"
                        checked={revised}
                        disabled={!ready}
                        onChange={(e) => setRevised(e.currentTarget.checked)}
                    />{" "}
                    Apply North&apos;s census revision (125 households)
                </label>
            </p>
            <HorizontalScroller label="Bed nets by district, scrolls sideways">
                <table className="fieldwork-report">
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
                                            {c.denominator.revised && (
                                                <>
                                                    <br />
                                                    <span className="fieldwork-revised">
                                                        Revised {day(c.denominator.revised)}
                                                    </span>
                                                </>
                                            )}
                                        </td>
                                        <td>{words(c)}</td>
                                    </>
                                ) : (
                                    <td colSpan={3}>{words(c)}</td>
                                )}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </HorizontalScroller>
            <p
                className="fieldwork-north"
                role="status"
            >
                North: {words(north)}
            </p>
        </main>
    );
}
