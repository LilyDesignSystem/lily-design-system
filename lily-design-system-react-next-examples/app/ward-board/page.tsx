"use client";

// Ward board (spec/healthcare-ui item 9, P27-T9), ported from the SvelteKit reference: every bed's state is words, not colour,
// and live updates are summarised in one polite status region rather than announced cell by cell. The list names its scope
// (P53-T11). A historical snapshot (P61-T2) is an earlier, read-only copy of the board with its ward, date and time on screen:
// its own frozen data, with no cleaning action and no live region; returning shows the current board and puts focus back on
// the control that opened it. e2e/ward-board.spec.ts checks it.

import { useEffect, useRef, useState } from "react";
import BackLink from "@lily/BackLink";
import Button from "@lily/Button";
import HorizontalScroller from "@lily/HorizontalScroller";
import Table from "@lily/Table";
import TableHead from "@lily/TableHead";
import TableBody from "@lily/TableBody";
import TableRow from "@lily/TableRow";
import TableTH from "@lily/TableTH";
import TableTD from "@lily/TableTD";
import EarlyWarningScoreView from "@lily/EarlyWarningScoreView";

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

function BedTable({ label, beds }: { label: string; beds: readonly Bed[] }) {
    return (
        <HorizontalScroller label={label}>
            <Table label={label}>
                <TableHead>
                    <TableRow>
                        <TableTH scope="col">Bed</TableTH>
                        <TableTH scope="col">State</TableTH>
                        <TableTH scope="col">Patient</TableTH>
                        <TableTH scope="col">Early warning score</TableTH>
                    </TableRow>
                </TableHead>
                <TableBody>
                    {beds.map((bed) => (
                        <TableRow
                            key={bed.bed}
                            data-state={bed.state}
                        >
                            <TableTH scope="row">{bed.bed}</TableTH>
                            <TableTD>{STATE_WORDS[bed.state]}</TableTD>
                            <TableTD>{bed.patient || "None"}</TableTD>
                            <TableTD>
                                {bed.score !== undefined && bed.band ? (
                                    <EarlyWarningScoreView
                                        system="NEWS2"
                                        score={bed.score}
                                        band={bed.band}
                                        bandLabel={BAND_WORDS[bed.band]}
                                    />
                                ) : (
                                    "Not applicable"
                                )}
                            </TableTD>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </HorizontalScroller>
    );
}

export default function WardBoardPage() {
    const [beds, setBeds] = useState<Bed[]>([
        { bed: "Bed 1", state: "occupied", patient: "JONES, Mary", score: 1, band: "low" },
        { bed: "Bed 2", state: "occupied", patient: "OKAFOR, Chidi", score: 6, band: "medium" },
        { bed: "Bed 3", state: "cleaning", patient: "" },
        { bed: "Bed 4", state: "free", patient: "" },
    ]);
    const [view, setView] = useState<"current" | "snapshot">("current");
    // Focus follows a change of view the person asked for, never the first render.
    const moved = useRef(false);
    const snapshotOpener = useRef<HTMLButtonElement>(null);
    const snapshotHeading = useRef<HTMLHeadingElement>(null);
    useEffect(() => {
        if (!moved.current) return;
        if (view === "snapshot") snapshotHeading.current?.focus();
        else snapshotOpener.current?.focus();
    }, [view]);

    // A press before the page's script is ready would be lost without a word, so the buttons wait for it.
    const [ready, setReady] = useState(false);
    useEffect(() => setReady(true), []);

    function show(next: "current" | "snapshot") {
        moved.current = true;
        setView(next);
    }

    function finishCleaning() {
        setBeds((list) => list.map((b) => (b.state === "cleaning" ? { ...b, state: "free" } : b)));
    }

    return (
        <main className="page-wrapper">
            <BackLink href="/">Back to examples</BackLink>
            <h1>Ward board</h1>

            <p>
                A ward board. Each bed&apos;s state is written in words, and changes are summarised
                in one status line instead of being announced one cell at a time.
            </p>

            {view === "current" ? (
                <>
                    <p>
                        <button
                            type="button"
                            className="button"
                            ref={snapshotOpener}
                            disabled={!ready}
                            onClick={() => show("snapshot")}
                        >
                            View the 06:00 snapshot
                        </button>
                    </p>

                    <p className="ward-board-scope">
                        Ward 7, Riverside Hospital (invented), now. Other wards are not shown.
                    </p>

                    <p
                        className="ward-board-summary"
                        role="status"
                    >
                        {summarise(beds)}
                    </p>

                    <BedTable
                        label="Beds on Ward 7"
                        beds={beds}
                    />

                    <Button
                        disabled={!ready}
                        onClick={finishCleaning}
                    >
                        Mark cleaning finished
                    </Button>
                </>
            ) : (
                <section
                    className="ward-board-snapshot"
                    aria-labelledby="ward-board-snapshot-heading"
                    data-read-only=""
                >
                    <h2
                        id="ward-board-snapshot-heading"
                        tabIndex={-1}
                        ref={snapshotHeading}
                    >
                        {SNAPSHOT.ward} as it was at{" "}
                        <time dateTime={SNAPSHOT.at}>{SNAPSHOT.atWords}</time>
                    </h2>
                    <p>A snapshot: read-only, and not the current state of the ward.</p>
                    <p className="ward-board-snapshot-summary">{summarise(SNAPSHOT.beds)}</p>
                    <BedTable
                        label={`Beds on ${SNAPSHOT.ward} at ${SNAPSHOT.atWords}`}
                        beds={SNAPSHOT.beds}
                    />
                    <p>
                        <button
                            type="button"
                            className="button"
                            onClick={() => show("current")}
                        >
                            Return to the current board
                        </button>
                    </p>
                </section>
            )}
        </main>
    );
}
