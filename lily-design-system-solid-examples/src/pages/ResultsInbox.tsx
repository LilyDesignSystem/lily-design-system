import type { JSX } from "@solidjs/web";
import { For, createSignal } from "solid-js";
import {
    BackLink,
    HorizontalScroller,
    ObservationView,
    Table,
    TableBody,
    TableHead,
    TableRow,
    TableTD,
    TableTH,
} from "@lilydesignsystem/solid-headless";

// Results inbox (tasks.md P40-T7, spec/lessons/ehr-products item 9), ported from the SvelteKit reference as in the React app:
// results awaiting review, each with two identifiers, the result's flag in words, a priority in words and data-priority, and a
// review state in words. Rows are chosen with real checkboxes and a select-all with a mixed state; the bulk actions are buttons
// named for what they do. A change is summarised once in a polite status line and focus stays on the button. The list names its
// scope (P53-T11). e2e/results-inbox.spec.ts checks it.

type Result = {
    id: string;
    patient: string;
    born: string;
    number: string;
    test: string;
    value: string;
    unit: string;
    interpretation: string;
    flagLabel: string;
    range: string;
    received: string;
    receivedLabel: string;
    priority: "routine" | "urgent";
    reviewedBy?: string;
};
const PRIORITY_WORDS = { routine: "Routine", urgent: "Urgent" };
// The reviewer is the signed-in clinician; the time is when the button was pressed. Both are the application's.
const REVIEWER = "Dr A. Rahman";
const START: Result[] = [
    {
        id: "r1",
        patient: "JONES, Mary",
        born: "4 Mar 1958",
        number: "943 476 5919",
        test: "Potassium",
        value: "5.9",
        unit: "mmol/L",
        interpretation: "H",
        flagLabel: "High",
        range: "3.5–5.3",
        received: "2026-11-20T08:12",
        receivedLabel: "08:12",
        priority: "urgent",
    },
    {
        id: "r2",
        patient: "OKAFOR, Chidi",
        born: "12 Jul 1990",
        number: "943 476 5870",
        test: "Haemoglobin",
        value: "131",
        unit: "g/L",
        interpretation: "N",
        flagLabel: "",
        range: "130–170",
        received: "2026-11-20T08:40",
        receivedLabel: "08:40",
        priority: "routine",
    },
    {
        id: "r3",
        patient: "NGUYEN, Linh",
        born: "30 Sep 1977",
        number: "943 476 5900",
        test: "Sodium",
        value: "128",
        unit: "mmol/L",
        interpretation: "L",
        flagLabel: "Low",
        range: "133–146",
        received: "2026-11-20T09:05",
        receivedLabel: "09:05",
        priority: "routine",
    },
];

export default function ResultsInbox(): JSX.Element {
    const [results, setResults] = createSignal(START);
    const [selected, setSelected] = createSignal<string[]>([]);
    const [summary, setSummary] = createSignal("");
    const unreviewed = () => results().filter((r) => !r.reviewedBy).length;
    const allSelected = () => selected().length === results().length;
    let selectAll: HTMLInputElement | undefined;

    // The select-all box shows "some" as its mixed state, which a screen reader announces as "mixed". indeterminate is a property
    // with no attribute, so it is set here, each time the selection changes.
    function choose(next: string[]) {
        setSelected(next);
        if (selectAll) selectAll.indeterminate = next.length > 0 && next.length < results().length;
    }

    function markReviewed() {
        const chosen = selected();
        if (chosen.length === 0) return setSummary("Select at least one result first.");
        setResults((list) =>
            list.map((r) =>
                chosen.includes(r.id) ? { ...r, reviewedBy: `${REVIEWER} at 09:30` } : r,
            ),
        );
        setSummary(`${chosen.length} marked as reviewed.`);
        choose([]);
    }

    function markUrgent() {
        const chosen = selected();
        if (chosen.length === 0) return setSummary("Select at least one result first.");
        setResults((list) =>
            list.map((r) => (chosen.includes(r.id) ? { ...r, priority: "urgent" } : r)),
        );
        setSummary(`${chosen.length} marked as urgent.`);
    }

    return (
        <main class="page-wrapper">
            <BackLink href="/">Back to examples</BackLink>
            <h1>Results inbox</h1>
            <p>
                Results waiting for a clinician to review. Each flag, priority and review state is
                written in words; choose results with the checkboxes and act on them together.
            </p>
            <p class="results-inbox-coverage">
                Example General Practice (invented), results received today: {results().length},
                oldest first; {unreviewed()} not yet reviewed. Results for other practices and
                earlier days are not in this list.
            </p>
            <div
                class="results-inbox-actions"
                role="group"
                aria-label="Actions on the selected results"
            >
                <button
                    type="button"
                    class="button"
                    onClick={markReviewed}
                >
                    Mark selected as reviewed
                </button>{" "}
                <button
                    type="button"
                    class="button"
                    onClick={markUrgent}
                >
                    Mark selected as urgent
                </button>
            </div>
            <p
                class="results-inbox-summary"
                role="status"
            >
                {summary()}
            </p>

            <HorizontalScroller label="Results waiting for review">
                <Table label="Results waiting for review">
                    <TableHead>
                        <TableRow>
                            <TableTH scope="col">
                                <input
                                    ref={(el) => (selectAll = el)}
                                    type="checkbox"
                                    aria-label="Select all results"
                                    checked={allSelected()}
                                    defaultChecked={allSelected()}
                                    onChange={(e) =>
                                        choose(
                                            e.currentTarget.checked
                                                ? results().map((r) => r.id)
                                                : [],
                                        )
                                    }
                                />
                            </TableTH>
                            <TableTH scope="col">Patient</TableTH>
                            <TableTH scope="col">Result</TableTH>
                            <TableTH scope="col">Received</TableTH>
                            <TableTH scope="col">Priority</TableTH>
                            <TableTH scope="col">Review</TableTH>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        <For each={results()}>
                            {(r) => (
                                <TableRow
                                    data-priority={r.priority}
                                    data-reviewed={r.reviewedBy ? "" : undefined}
                                >
                                    <TableTD>
                                        <input
                                            type="checkbox"
                                            aria-label={`Select ${r.test} for ${r.patient}`}
                                            checked={selected().includes(r.id)}
                                            defaultChecked={selected().includes(r.id)}
                                            onChange={(e) => {
                                                const on = e.currentTarget.checked;
                                                choose(
                                                    on
                                                        ? [...selected(), r.id]
                                                        : selected().filter((x) => x !== r.id),
                                                );
                                            }}
                                        />
                                    </TableTD>
                                    <TableTH scope="row">
                                        {r.patient}
                                        <br />
                                        Born {r.born}, NHS number {r.number}
                                    </TableTH>
                                    <TableTD>
                                        {r.test}:{" "}
                                        <ObservationView
                                            value={r.value}
                                            unit={r.unit}
                                            interpretation={r.interpretation}
                                            flagLabel={r.flagLabel}
                                            range={r.range}
                                        />
                                    </TableTD>
                                    <TableTD>
                                        <time datetime={r.received}>{r.receivedLabel}</time>
                                    </TableTD>
                                    <TableTD>{PRIORITY_WORDS[r.priority]}</TableTD>
                                    <TableTD>
                                        {r.reviewedBy
                                            ? `Reviewed by ${r.reviewedBy}`
                                            : "Not reviewed"}
                                    </TableTD>
                                </TableRow>
                            )}
                        </For>
                    </TableBody>
                </Table>
            </HorizontalScroller>
        </main>
    );
}
