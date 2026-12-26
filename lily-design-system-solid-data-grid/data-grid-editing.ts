/**
 * The cell-editing rules of a data grid, as pure functions: which cells can be edited, what the editor starts with, what a
 * draft becomes, and whether a new value differs from the old one. Framework-neutral, so every catalog can use the same rules
 * and they are tested without a browser (tasks.md P12-T11). The component keeps the editor, focus, history and announcements.
 */

import {
    isCivilTime,
    isInvalidForType,
    isZonedTime,
    linkParts,
    type TypedColumn,
} from "./cell-types";
import { contentKeys, sameValue as sameHistoryValue } from "./edit-history";

export type EditableColumn<Row> = {
    type?: string;
    editable?: boolean;
    editor?: string;
    personEditor?: unknown;
    source?: (row: Row) => unknown;
    parse?: (draft: string, row: Row) => unknown;
    timeZones?: readonly { id: string; disabled?: boolean }[];
    /** This column's BCP 47 locale; it wins over the grid's. */
    locale?: string;
};

/** A cell a person can edit through the grid: not a rollup, a file cell (it has its own widgets) or a person cell with no editor. */
export function isEditableColumn<Row>(column: EditableColumn<Row>): boolean {
    if (!column.editable) return false;
    if (column.type === "rollup" || column.type === "file") return false;
    return !(column.type === "person" && !column.personEditor);
}

/** Radio cells commit through their own inputs and still participate in undo. */
export function usesCellEditor<Row>(column: EditableColumn<Row>): boolean {
    return column.type !== "radio" && isEditableColumn(column);
}

/** The value the row holds: a formula column holds its expression, not the result the cell shows. */
export function heldValue<Row, Column extends EditableColumn<Row>>(
    column: Column,
    row: Row,
    read: (column: Column, row: Row) => unknown,
): unknown {
    return column.type === "formula" && column.source ? column.source(row) : read(column, row);
}

/**
 * What the editor starts with. A time with a zone keeps both; a link edits its address; nothing is an empty box. A number
 * in a column with a locale (its own, else the grid's) starts with the locale's decimal sign, so it reads back as it was.
 */
export function draftFor<Row>(
    column: EditableColumn<Row>,
    held: unknown,
    locale?: string,
): { draft: string; zone?: string } {
    if (column.type === "time-zone") {
        const zoned = isZonedTime(held) ? held : null;
        return {
            draft: zoned?.time ?? "",
            zone: zoned?.timeZone ?? column.timeZones?.find((option) => !option.disabled)?.id ?? "",
        };
    }
    if (column.type === "link") return { draft: linkParts(held)?.href ?? "" };
    const numberLocale = column.locale ?? locale;
    if (column.editor === "number" && typeof held === "number" && numberLocale)
        return { draft: numberDraft(held, numberLocale) };
    return { draft: held === null || held === undefined ? "" : String(held) };
}

/** Identity survives draft changes and validation errors, but never another opening of the same cell. */
export type CellDraft = {
    session: symbol;
    matchesOriginal: (value: unknown) => boolean;
    locale?: string;
    draft: string;
    zone?: string;
};

// Preserve mutable content as it was at opening, including cycles. Opaque values keep their identity.
function snapshot(value: unknown, seen: WeakMap<object, object>): unknown {
    if (value === null || typeof value !== "object") return value;
    if (value instanceof Date) return new Date(value.getTime());
    if (seen.has(value)) return seen.get(value);
    const keys = contentKeys(value);
    if (!keys) return value;
    const copy = Array.isArray(value) ? new Array(value.length) : Object.create(null);
    seen.set(value, copy);
    for (const key of keys) {
        Object.defineProperty(copy, key, {
            value: snapshot(Reflect.get(value, key), seen),
            enumerable: true,
        });
    }
    return copy;
}

function originalMatcher(original: unknown): CellDraft["matchesOriginal"] {
    const initial = snapshot(original, new WeakMap());
    return (value) => sameValue(initial, value);
}

export function beginEdit<Row>(
    column: EditableColumn<Row>,
    original: unknown,
    locale?: string,
): CellDraft {
    return {
        session: Symbol(),
        matchesOriginal: originalMatcher(original),
        locale: column.locale ?? locale,
        ...draftFor(column, original, locale),
    };
}

/** A lookup may finish after cancellation or after a different editor has opened. */
export function personActions(
    session: symbol,
    current: () => CellDraft | null,
    commit: (choice: { value: unknown }) => void,
    cancel: () => void,
) {
    return {
        commit(value: unknown) {
            if (current()?.session === session) commit({ value });
        },
        cancel() {
            if (current()?.session === session) cancel();
        },
    };
}

/** What `onCellEdit` returned is a save still under way: a promise, or anything with a `then`. */
export function isPendingSave(result: unknown): result is PromiseLike<unknown> {
    return typeof (result as PromiseLike<unknown> | null | undefined)?.then === "function";
}

/**
 * The words for a save that failed: the reason when it is text, meant for the person, else `fallback`. An `Error`'s message is for
 * developers ("Failed to fetch"), in no particular language, so it is never shown.
 */
export function saveErrorText(reason: unknown, fallback: string | undefined): string {
    return typeof reason === "string" && reason.trim() !== "" ? reason : (fallback ?? "");
}

/**
 * The value a draft means. A column's own `parse` wins; an empty number, date, time, select or zoned time is no value. A
 * number is read in the column's locale, else the grid's `locale` (`parseLocaleNumber`).
 */
export function parseDraft<Row>(
    column: EditableColumn<Row>,
    row: Row,
    draft: string,
    zone?: string,
    locale?: string,
): unknown {
    return parseEdit(column, row, { draft, zone, locale: column.locale ?? locale });
}

// A native time field with step=1 may add or omit zero seconds. Preserve
// the stored precision so this alone never creates a change or undo step.
function timeDraft(draft: string, original: unknown): string {
    return isCivilTime(original) &&
        isCivilTime(draft) &&
        (draft === original + ":00" || original === draft + ":00")
        ? original
        : draft;
}

/** An open editor keeps the effective locale it started with, even if the grid or column changes locale. */
export function parseEdit<Row>(
    column: EditableColumn<Row>,
    row: Row,
    { draft, zone, locale }: { draft: string; zone?: string; locale?: string },
    original?: unknown,
): unknown {
    if (column.parse) return column.parse(draft, row);
    if (column.type === "time-zone") {
        if (draft === "") return null;
        const stored = isZonedTime(original) ? original : undefined;
        const time = timeDraft(draft, stored?.time);
        if (stored && stored.time === time && stored.timeZone === zone) return stored;
        return { time, timeZone: zone ?? "" };
    }
    if (column.editor === "time") return draft === "" ? null : timeDraft(draft, original);
    if (column.editor === "number")
        return draft.trim() === "" ? null : parseLocaleNumber(draft, locale);
    if (column.editor === "date" || column.editor === "select") return draft === "" ? null : draft;
    return draft;
}

/** Check choices again at commit. A disabled option may still describe an
 * existing value, but it cannot be newly assigned by a pending edit. */
export function isInvalidEdit(column: TypedColumn, value: unknown, previous?: unknown): boolean {
    if (column.editor === "number" && !column.parse && value !== null && !Number.isFinite(value))
        return true;
    if (
        (column.type === "select" || column.type === "radio") &&
        value !== previous &&
        column.options?.some((option) => option.id === value && option.disabled)
    )
        return true;
    if (column.type === "time-zone" && column.timeZones && isZonedTime(value))
        return (
            !sameValue(value, previous) &&
            !column.timeZones.some((option) => option.id === value.timeZone && !option.disabled)
        );
    return isInvalidForType(column, value);
}

/** Grid edits also treat the two signs of zero as the same number. */
export function sameValue(a: unknown, b: unknown): boolean {
    return a === b || sameHistoryValue(a, b);
}

/**
 * A number editor's input type (tasks.md P80-T1). With a locale, a text box with `inputmode="decimal"`, so the reader's "1,5"
 * reaches `parseLocaleNumber`: a browser's number box drops what its own language does not read, and hands the script a
 * point that a German grid would take as a group mark. Without one, the browser's number box, as before.
 */
export function numberInputType(column: { locale?: string }, locale?: string): "number" | "text" {
    return (column.locale ?? locale) ? "text" : "number";
}

/** A number as its editor starts in a locale: its shortest form, with the locale's decimal sign; an exponent stays as it is. */
function numberDraft(value: number, locale: string): string {
    const text = String(value);
    if (/[eE]/.test(text)) return text;
    const decimal = new Intl.NumberFormat(locale)
        .formatToParts(0.5)
        .find((part) => part.type === "decimal")!.value;
    return text.replace(".", decimal);
}

/** Apostrophes a Swiss number groups with, and space characters a number groups its digits with: space, no-break space, narrow no-break space, thin space. */
const APOSTROPHES = ["'", "\u2019"];
const SPACE_GROUPS = [" ", "\u00a0", "\u202f", "\u2009"];

/**
 * A number typed in the reader's language (tasks.md P80-T1). Without a `locale`, this is `Number(text)`, as before. With one,
 * the decimal and group symbols, the minus sign and the digits come from `Intl.NumberFormat(locale)`: German "1,5" is 1.5,
 * French "1 234,5" is 1234.5 (any space groups when the locale groups with a space), Hindi "1,23,456.7" is 123456.7. A `.`
 * also reads as the decimal point, unless it is the locale's group symbol and sits where groups go ("1.234" in German is
 * 1234, "1.5" is 1.5). Groups are checked: the first holds one to three digits, the last three, any between two or three.
 * Anything else is NaN, the value `Number` gives for text it cannot read, so the grid rejects it the same way.
 */
export function parseLocaleNumber(text: string, locale?: string): number {
    if (!locale) return Number(text);
    const format = new Intl.NumberFormat(locale);
    // Every locale has all three (checked for the 64 label-pack locales and more).
    const symbol = Object.fromEntries(
        format.formatToParts(-1234567.5).map((part) => [part.type, part.value]),
    ) as Record<"decimal" | "group" | "minusSign", string>;
    const decimal = symbol.decimal;
    const group = symbol.group;
    const groups = [SPACE_GROUPS, APOSTROPHES].find((marks) => marks.includes(group)) ?? [group];
    // Direction marks: right-to-left locales format a minus sign with them, so a copied value carries them.
    let body = text.replace(/[\u200e\u200f\u061c\u202a-\u202e\u2066-\u2069]/g, "").trim();
    for (let digit = 0; digit <= 9; digit++)
        body = body.split(format.format(digit)).join(String(digit));
    let sign = 1;
    const minus = [symbol.minusSign, "-", "\u2212"];
    const lead = [...minus, "+"].find((mark) => body.startsWith(mark));
    if (lead) {
        if (minus.includes(lead)) sign = -1;
        body = body.slice(lead.length);
    }
    // numberDraft uses a point and an explicitly signed exponent in every locale.
    // Read the whole literal at once so "1.234e-7" never groups as 1234 or rounds twice.
    if (/^[0-9]+(?:\.[0-9]+)?[eE][+-][0-9]+$/.test(body)) return sign * Number(body);
    const grouped = (whole: string, marks: string[]): string | null => {
        let chunks = [whole];
        for (const mark of marks) chunks = chunks.flatMap((chunk) => chunk.split(mark));
        if (!chunks.every((chunk) => /^[0-9]+$/.test(chunk))) return null;
        if (chunks.length === 1) return chunks[0];
        const ok = chunks.every((chunk, at) =>
            at === 0
                ? chunk.length <= 3
                : at === chunks.length - 1
                  ? chunk.length === 3
                  : chunk.length === 2 || chunk.length === 3,
        );
        return ok ? chunks.join("") : null;
    };
    const read = (point: string): number => {
        const at = body.indexOf(point);
        if (body.indexOf(point, at + 1) >= 0) return NaN;
        const fraction = body.slice(at + point.length);
        const whole = body.slice(0, at);
        if (!/^[0-9]+$/.test(fraction)) return NaN;
        const digits = whole === "" ? "0" : grouped(whole, groups);
        return digits === null ? NaN : sign * Number(digits + "." + fraction);
    };
    if (body.includes(decimal)) return read(decimal);
    const whole = grouped(body, groups);
    if (whole !== null && body !== "") return sign * Number(whole);
    if (decimal !== "." && body.includes(".")) return read(".");
    return NaN;
}
