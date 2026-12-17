"use client";

// Compare two versions of a record and choose one value per field (tasks.md P96-T18, ported from the SvelteKit
// reference in P96-T42; Roadmaps' conflict review is the case). The RecordComparison composition puts each field in a
// Diff with two labelled values: an empty value, long Welsh text and a structured list are here. The sides stack in a
// narrow container, each still under its source's name; a choice survives a resize because only CSS changes.
// e2e/record-comparison.spec.ts checks it.

import { useState } from "react";
import BackLink from "@lily/BackLink";
import Button from "@lily/Button";
import RecordComparison, {
    type ComparedField,
    type ComparedSource,
} from "@/lib/compositions/RecordComparison";

const sources: [ComparedSource, ComparedSource] = [
    { id: "mine", label: "Your version" },
    { id: "theirs", label: "Published version" },
];
const fields: ComparedField[] = [
    {
        id: "title",
        name: "Title",
        values: [{ text: "Online repeat prescriptions" }, { text: "Repeat prescriptions online" }],
    },
    {
        id: "summary-cy",
        name: "Summary in Welsh",
        values: [
            {
                lang: "cy",
                text: "Bydd cleifion yn gallu archebu presgripsiynau amlroddadwy drwy Ap GIG Cymru, a gweld pryd y byddant yn barod i'w casglu o'u fferyllfa gymunedol leol.",
            },
            { text: "" },
        ],
    },
    {
        id: "tags",
        name: "Tags",
        values: [
            { items: ["Pharmacy", "NHS Wales App", "Prescriptions"] },
            { items: ["Pharmacy", "Primary care"] },
        ],
    },
];

export default function RecordComparisonPage() {
    const [choices, setChoices] = useState<Record<string, string>>({});
    const [applied, setApplied] = useState("");
    const chosen = Object.keys(choices).length;

    return (
        <main className="page-wrapper">
            <BackLink href="/">Back to examples</BackLink>
            <h1>Compare two versions of a record</h1>
            <p>
                Someone published this roadmap item while you were editing it. For each field,
                choose the value to keep. On a narrow screen the two values stack, each under the
                name of its version.
            </p>

            <h2>Choose a value for each field</h2>
            <RecordComparison
                fields={fields}
                sources={sources}
                choices={choices}
                onChoicesChange={setChoices}
                choose
                emptyText="No value"
            />
            <p
                className="record-comparison-progress"
                role="status"
            >
                {chosen} of {fields.length} fields chosen.
            </p>
            <Button
                onClick={() =>
                    setApplied(fields.map((f) => `${f.id}:${choices[f.id] ?? "none"}`).join(" "))
                }
            >
                Apply choices
            </Button>
            {applied && (
                <p
                    className="record-comparison-applied"
                    data-applied={applied}
                >
                    Choices applied.
                </p>
            )}

            <h2>Compare without choosing</h2>
            <RecordComparison
                fields={fields.slice(0, 1)}
                sources={sources}
                emptyText="No value"
            />
        </main>
    );
}
