export type Part = "day" | "month" | "year";
export type Parts = Record<Part, string>;

const SEQUENCES: Record<"ymd" | "dmy" | "mdy", Part[]> = {
    ymd: ["year", "month", "day"],
    dmy: ["day", "month", "year"],
    mdy: ["month", "day", "year"],
};

export type Precision = "day" | "month" | "year";

/** The parts shown at each precision, in ISO order. */
const PARTS: Record<Precision, Part[]> = {
    day: ["year", "month", "day"],
    month: ["year", "month"],
    year: ["year"],
};

/** The parts of a value of this precision (YYYY-MM-DD, YYYY-MM or YYYY), or empty parts for anything else. */
export function split(v: string | null | undefined, shown: Part[]): Parts {
    const m = /^(\d{1,4})(?:-(\d{1,2})(?:-(\d{1,2}))?)?$/.exec(v ?? "");
    const filled = m ? [m[1], m[2], m[3]].filter((x) => x !== undefined).length : 0;
    if (!m || filled !== shown.length) return { year: "", month: "", day: "" };
    return { year: m[1], month: m[2] ?? "", day: m[3] ?? "" };
}

/** The value when every shown part fits its ISO width, else "". The calendar check is the consumer's. */
export function join(p: Parts, shown: Part[]): string {
    // Programmatic input and restored values can bypass the native maxlength.
    if (!shown.every((part) => (part === "year" ? /^\d{1,4}$/ : /^\d{1,2}$/).test(p[part])))
        return "";
    const iso = [p.year.padStart(4, "0"), p.month.padStart(2, "0"), p.day.padStart(2, "0")];
    return iso.slice(0, shown.length).join("-");
}

/** Only the displayed parts belong in form data. Unknown attributes fall back to ISO order. */
export function dateParts(precision: string | null): Part[] {
    return [...PARTS[precision === "year" || precision === "month" ? precision : "day"]];
}

export function dateSequence(order: string | null, shown: Part[]): Part[] {
    const sequence = order === "dmy" || order === "mdy" ? SEQUENCES[order] : SEQUENCES.ymd;
    return sequence.filter((part) => shown.includes(part));
}

/** A native reset can blank a field whose binding didn't change, so write
 * the parts even if the user only edited one of them. */
export function restoreDateFields(
    root: Element | undefined | null,
    parts: Parts,
    shown: Part[],
): void {
    if (!root) return;
    for (const part of shown) {
        const field = root.querySelector<HTMLInputElement>("input.date-field-" + part);
        if (field) field.value = parts[part];
    }
}
