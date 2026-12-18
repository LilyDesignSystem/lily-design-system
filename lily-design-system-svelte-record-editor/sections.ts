// Sections of a record editor (tasks.md P86-T6): how the fields are grouped on screen. The draft knows nothing of them.
import type { RecordField } from "./record-draft.js";

export interface RecordEditorSection<K extends string> {
    /** Unique among the sections; `data-section` on the element. */
    key: string;
    /** The visible legend, which names the group. The consumer's words. */
    legend: string;
    /** The keys of its fields. Together the sections hold every field of the draft once, in the draft's order. */
    fields: readonly K[];
    /** A `<details>` the person can open and close, closed unless `open`. Default: a `<fieldset>`, always shown. */
    collapsible?: boolean;
    /** Whether a collapsible section starts open. */
    open?: boolean;
}

/**
 * Throws unless the sections hold every field once, in the draft's order: a field left out would never be drawn, and one
 * out of order would make "the first invalid field" differ from the first one on screen.
 */
export function checkSections<K extends string>(
    fields: readonly RecordField<K>[],
    sections: readonly RecordEditorSection<K>[],
): void {
    const keys = new Set<string>();
    for (const { key } of sections) {
        if (keys.has(key)) throw new Error(`RecordEditor: duplicate section key "${key}"`);
        keys.add(key);
    }
    const placed = sections.flatMap((section) => section.fields);
    for (let index = 0; index < Math.max(fields.length, placed.length); index += 1) {
        const want = fields[index]?.key;
        if (placed[index] === want) continue;
        throw new Error(
            want === undefined
                ? `RecordEditor: the sections name "${placed[index]}" twice, or it is not a field`
                : `RecordEditor: the sections must hold every field once, in order; expected "${want}", found ${placed[index] === undefined ? "none" : `"${placed[index]}"`}`,
        );
    }
}
