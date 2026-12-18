// The fields every record editor's harness page draws, so the same specs run against all six (tasks.md P86-T12).
import { required } from "../record-draft.js";

export type Key = "title" | "status" | "when" | "dose" | "agree" | "hours" | "start" | "end";

export const VALUES = { title: "Records", status: "Beta" };

/** `today` is read when the date takes focus, never reactively. */
export function harnessFields(today: () => string) {
    return [
        {
            key: "title" as const,
            kind: "text" as const,
            label: "Title",
            validate: required<Key>("Enter a title"),
        },
        { key: "status" as const, kind: "text" as const, label: "Status" },
        {
            key: "when" as const,
            kind: "date" as const,
            label: "When",
            attributes: { max: today },
            badInputMessage: "Enter a real date",
        },
        {
            key: "dose" as const,
            kind: "number" as const,
            label: "Dose",
            badInputMessage: "Enter a number",
        },
        { key: "agree" as const, kind: "checkbox" as const, label: "Agreed" },
        {
            key: "hours" as const,
            kind: "group" as const,
            label: "Opening hours",
            hint: "On weekdays",
            validate: (_value: string, { draft }: { draft: Readonly<Record<Key, string>> }) =>
                draft.start && draft.end && draft.end <= draft.start ? "Must end later" : undefined,
        },
        { key: "start" as const, kind: "time" as const, label: "From", partOf: "hours" as const },
        { key: "end" as const, kind: "time" as const, label: "To", partOf: "hours" as const },
    ];
}
